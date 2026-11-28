# DriverPilot — Diseño Técnico: Módulo de Detección de Hardware (Hardware Detection)

| Documento | Especificación y Diseño Técnico de Arquitectura |
| :--- | :--- |
| **Módulo** | `Hardware Detection` (Detección e Inventario de Hardware) |
| **Sistema Operativo** | Windows 10 / Windows 11 (x64 / ARM64) |
| **Estado del Proyecto** | Rama `feature/hardware-detection` (Fase de Diseño Técnico Revisado) |
| **Fecha de Diseño** | Noviembre 2026 |
| **Versión** | 1.1.0-approved-design |

---

## 1. Objetivo del Módulo

El módulo **Hardware Detection** es el primer subsistema funcional de **DriverPilot**. Su objetivo es descubrir, enumerar, clasificar e inspeccionar exhaustivamente los componentes físicos y dispositivos Plug and Play (PnP) del equipo anfitrión en Windows, proveyendo un inventario técnico tipado, preciso, reproducible y enriquecido con identificadores de hardware (Hardware IDs, Compatible IDs) y metadatos del controlador actualmente instalado.

Este inventario constituye la base operativa indispensable sobre la cual los módulos posteriores realizarán:
1. El cotejo contra catálogos de controladores oficiales (fabricantes OEM e ISVs).
2. La determinación de controladores obsoletos, ausentes o defectuosos.
3. La verificación de compatibilidad de nuevas versiones antes de cualquier actualización.

El diseño respeta rigurosamente los principios de **Clean Architecture** establecidos en [`ARCHITECTURE.md`](../ARCHITECTURE.md): el dominio y los casos de uso permanecen 100% aislados de Tauri y de las APIs Win32 concretas, delegando el acceso nativo a adaptadores especializados de infraestructura.

---

## 2. Alcance Funcional

El sistema debe identificar y clasificar con precisión las siguientes familias de componentes y dispositivos:

### A. Procesador (CPU)
- **Datos obligatorios:** Fabricante (ej. AMD, Intel), Modelo/Nombre comercial (ej. "AMD Ryzen 5 3600 6-Core Processor"), Arquitectura (x86_64 / ARM64), Cantidad de núcleos físicos, Cantidad de procesadores lógicos activos, Socket, Velocidad base/máxima.
- **Topología de núcleos:** Determinada mediante `GetLogicalProcessorInformationEx` con `RelationProcessorCore` para obtener la relación exacta entre núcleos físicos, procesadores lógicos (SMT / HyperThreading) y clases de eficiencia (P-cores y E-cores en arquitecturas híbridas).
- **Procesadores lógicos activos:** Determinados mediante `GetActiveProcessorCount(ALL_PROCESSOR_GROUPS)` para garantizar compatibilidad con sistemas multi-socket o procesadores con más de 64 hilos lógicos.
- **Identificadores y características:** Microarquitectura (Familia, Modelo, Stepping), Signature y extensiones de instrucciones (CPUID flags: SSE, AVX, etc.).

### B. Placa Madre (Motherboard) y Firmware (BIOS/UEFI)
- **Placa madre:** Fabricante (ej. ASUSTeK COMPUTER INC.), Modelo/Producto (ej. "TUF GAMING B450M-PLUS II"), Versión de revisión (ej. "Rev X.0x"), Número de serie (cuando esté disponible).
- **Firmware / BIOS:** Fabricante/Vendor (ej. American Megatrends Inc.), Versión (ej. "4655"), Fecha de lanzamiento (Release Date).
- **Chipset:** Identificación del puente host/chipset (ej. AMD Promontory / B450) a través de los dispositivos PCI asociados (Device IDs en bus 0).

### C. Procesadores Gráficos (GPU / Adaptadores de Pantalla)
- **Componentes:** GPUs dedicadas (dGPU) e integradas (iGPU).
- **Datos obligatorios:** Fabricante comercial (NVIDIA, AMD, Intel), Nombre descriptivo, Hardware IDs (PCI\VEN_XXXX&DEV_XXXX&SUBSYS_XXXXXXXX&REV_XX), Compatible IDs, Subsystem ID (identifica al ensamblador OEM de la tarjeta, ej. ASUS, MSI, EVGA, Gigabyte).
- **Controlador asociado:** Nombre de archivo INF (ej. `oem4.inf`), Versión del driver instalado, Fecha del driver, Proveedor reportado.

### D. Adaptadores de Red (Network Interfaces)
- **Familias:** Controladores Ethernet (cableados) y Adaptadores Wi-Fi / Bluetooth.
- **Datos obligatorios:** Fabricante, Nombre del dispositivo, Hardware IDs (PCI o USB), Estado operativo (Working, HasProblem, Disabled, Disconnected), Driver asociado (INF, versión, fecha).
- **Clasificación:** Diferenciación conservadora de la naturaleza del dispositivo (físico, virtual o software) sin descartar interfaces de red del inventario técnico.

### E. Dispositivos y Controladores de Audio
- **Controladores de hardware (Class `MEDIA`):** Controladores High Definition Audio (HDAUDIO), codecs integrados (ej. Realtek ALC887), audio integrado en GPU (NVIDIA High Definition Audio), interfaces USB de audio externas.
- **Endpoints lógicos (Class `AudioEndpoint`):** Identificación de altavoces y micrófonos para trazabilidad, correlacionándolos con su controlador padre cuando sea posible.

### F. Controladoras y Dispositivos USB
- **Controladoras host:** xHCI (USB 3.0 / 3.1 / 3.2), eXtensible Host Controllers de chipset y CPU.
- **Hubs:** Root Hubs (`USB\ROOT_HUB30`) y hubs externos.
- **Dispositivos conectados:** Identificación de periféricos mediante `USB\VID_XXXX&PID_XXXX`, descriptor de producto, fabricante y clase funcional.

### G. Dispositivos PCI / PCIe
- Enumeración exhaustiva de los dispositivos del bus PCI: controladoras SATA/AHCI, controladoras NVMe, puentes PCI-to-PCI, controladoras SMBus, procesadores de seguridad (AMD PSP / Intel ME).

### H. Dispositivos Desconocidos o con Problemas de Controlador
- Detección de dispositivos sin driver funcional (amarillo en el Administrador de Dispositivos de Windows): Dispositivos con código de problema PnP (`ProblemCode` de Configuration Manager), tales como:
  - `CM_PROB_NOT_CONFIGURED` (Código 1: El dispositivo no está configurado / falta configuración inicial).
  - `CM_PROB_FAILED_START` (Código 10: El dispositivo no puede iniciar).
  - `CM_PROB_DISABLED` (Código 22: El dispositivo está deshabilitado por el usuario o sistema).
  - `CM_PROB_FAILED_INSTALL` (Código 28: Los controladores para este dispositivo no están instalados).
  - `CM_PROB_FAILED_POST_START` (Código 43: Windows detuvo este dispositivo porque informó problemas de hardware/driver).
- Extracción de sus Hardware IDs para permitir la búsqueda de drivers compatibles aun cuando el nombre descriptivo sea genérico ("Dispositivo desconocido").

---

## 3. Investigación de las APIs Nativas de Windows

Para lograr un sistema rápido, resiliente y de grado profesional, se investigaron a fondo los mecanismos provistos por el Windows SDK y el modelo de controladores de Windows.

### 3.1. SetupAPI (Unified Device Installation API)

SetupAPI es la API nativa fundamental de Windows para interactuar con el subsistema PnP y el catálogo de dispositivos instalados.

#### Funciones Clave
1. `SetupDiGetClassDevsW(ClassGuid, Enumerator, hwndParent, Flags) -> HDEVINFO`
   - Retorna un conjunto de información de dispositivos (`HDEVINFO`) que contiene los elementos que satisfacen los filtros de clase o enumerador.
   - **Decisión sobre alcance de escaneo:**
     - El escaneo predeterminado utiliza `Flags = DIGCF_ALLCLASSES | DIGCF_PRESENT`: Enumera **únicamente** los dispositivos que se encuentran físicamente o lógicamente presentes en el sistema en el momento del análisis.
     - Los dispositivos desconectados o históricos quedan excluidos del inventario predeterminado. Podrán incorporarse en iteraciones posteriores como una opción avanzada del escáner.
   - **Cierre del Handle:** Debe liberarse siempre mediante `SetupDiDestroyDeviceInfoList(HDEVINFO)`. En Rust se implementa mediante el patrón RAII (`Drop`).
2. `SetupDiEnumDeviceInfo(DeviceInfoSet, MemberIndex, &mut SP_DEVINFO_DATA) -> BOOL`
   - Itera secuencialmente sobre cada dispositivo dentro del conjunto (`MemberIndex = 0, 1, 2, ...`) hasta que falla con `ERROR_NO_MORE_ITEMS`.
   - Popula `SP_DEVINFO_DATA`, que expone:
     - `ClassGuid`: GUID de la clase de instalación del dispositivo.
     - `DevInst`: `DEVINST` (identificador numérico del nodo en el árbol de Configuration Manager).
3. `SetupDiGetDevicePropertyW(DeviceInfoSet, DeviceInfoData, PropertyKey, PropertyType, PropertyBuffer, BufferSize, RequiredSize, Flags) -> BOOL`
   - Función moderna introducida en Windows Vista y estándar en Windows 10/11 para el **Unified Device Property Model**.
   - Reemplaza a la función heredada `SetupDiGetDeviceRegistryPropertyW`, permitiendo consultar propiedades extendidas de controladores sin acceder manualmente al registro.
4. `SetupDiGetDeviceInstanceIdW(DeviceInfoSet, DeviceInfoData, DeviceInstanceId, DeviceInstanceIdSize, RequiredSize) -> BOOL`
   - Obtiene la cadena única del Device Instance ID (ej. `PCI\VEN_10DE&DEV_1F08&SUBSYS_1311196E&REV_A1\4&1fc990d7&0&0019`).

#### Propiedades del Modelo Unificado (DEVPKEY)
Utilizadas a través de `SetupDiGetDevicePropertyW`:

| Constante DEVPKEY | Tipo de Dato | Propósito en DriverPilot |
| :--- | :--- | :--- |
| `DEVPKEY_Device_DeviceDesc` | `DEVPROP_TYPE_STRING` | Descripción base del dispositivo según el archivo INF o bus. |
| `DEVPKEY_Device_FriendlyName` | `DEVPROP_TYPE_STRING` | Nombre amigable asignado (si existe). |
| `DEVPKEY_Device_Manufacturer` | `DEVPROP_TYPE_STRING` | Nombre del fabricante reportado por el driver. |
| `DEVPKEY_Device_Class` | `DEVPROP_TYPE_STRING` | Nombre legible de la clase PnP (ej. "Display", "Net"). |
| `DEVPKEY_Device_ClassGuid` | `DEVPROP_TYPE_GUID` | GUID de clase oficial de Windows. |
| `DEVPKEY_Device_HardwareIds` | `DEVPROP_TYPE_STRING_LIST` (`REG_MULTI_SZ`) | Lista ordenada de Hardware IDs desde el más específico al más genérico. |
| `DEVPKEY_Device_CompatibleIds` | `DEVPROP_TYPE_STRING_LIST` (`REG_MULTI_SZ`) | Lista de IDs de compatibilidad genéricos. |
| `DEVPKEY_Device_DriverVersion` | `DEVPROP_TYPE_STRING` | Versión exacta del controlador (ej. "32.0.15.6614"). |
| `DEVPKEY_Device_DriverDate` | `DEVPROP_TYPE_FILETIME` | Fecha de compilación del controlador. |
| `DEVPKEY_Device_DriverProvider` | `DEVPROP_TYPE_STRING` | Empresa proveedora del driver (ej. "NVIDIA", "Realtek"). |
| `DEVPKEY_Device_DriverInfPath` | `DEVPROP_TYPE_STRING` | Nombre del archivo INF instalado en `System32\DriverStore` (ej. `oem4.inf`). |
| `DEVPKEY_Device_DriverDescription` | `DEVPROP_TYPE_STRING` | Nombre del dispositivo según el controlador asignado. |
| `DEVPKEY_Device_Parent` | `DEVPROP_TYPE_STRING` | Device Instance ID del nodo padre (puente, bus o hub). |
| `DEVPKEY_Device_EnumeratorName` | `DEVPROP_TYPE_STRING` | Nombre del enumerador raíz (ej. "PCI", "USB", "HDAUDIO", "ROOT", "SWD"). |
| `DEVPKEY_Device_ProblemCode` | `DEVPROP_TYPE_UINT32` | Código numérico de error PnP si el dispositivo presenta falla. |
| `DEVPKEY_Device_DevNodeStatus` | `DEVPROP_TYPE_UINT32` | Máscara de bits de estado del DevNode (`DN_*`). |

---

### 3.2. Configuration Manager API (`CfgMgr32`)

Es la API de bajo nivel que gestiona el árbol dinámico de dispositivos de Windows.

#### Funciones Clave
1. `CM_Get_DevNode_Status(&mut StatusFlags, &mut ProblemCode, DevInst, Flags)`
   - Obtiene el estado en tiempo real del nodo PnP (`DevInst`).
   - `StatusFlags`: Máscara con flags como `DN_STARTED` (0x00000008), `DN_HAS_PROBLEM` (0x00000400), `DN_DISABLEABLE`, `DN_REMOVABLE`, etc.
   - `ProblemCode`: Código numérico exacto de problema devuelto por el kernel cuando `DN_HAS_PROBLEM` está activo.
   - **Tratamiento del estado operativo:**
     - `DN_STARTED` **no se interpreta como garantía absoluta de funcionamiento correcto**. Un dispositivo puede tener el flag `DN_STARTED` activo pero reportar simultáneamente advertencias o problemas en flags secundarios.
     - Es obligatorio comprobar el indicador `DN_HAS_PROBLEM` (0x00000400) y evaluar el `ProblemCode`.
     - Se preservan siempre los valores enteros originales (`raw_status` y `raw_problem_code`) para diagnóstico técnico.
   - **Asignación canónica de Códigos de Problema PnP (según `cfgmgr32.h`):**
     - `CM_PROB_NOT_CONFIGURED` = 1 (Código 1: Dispositivo no configurado).
     - `CM_PROB_FAILED_START` = 10 (Código 10: Error al iniciar el dispositivo).
     - `CM_PROB_DISABLED` = 22 (Código 22: Dispositivo deshabilitado).
     - `CM_PROB_FAILED_INSTALL` = 28 (Código 28: Falta controlador para el dispositivo).
     - `CM_PROB_FAILED_POST_START` = 43 (Código 43: Dispositivo detenido por falla reportada).
   - **Integración con SetupAPI:** La estructura `SP_DEVINFO_DATA` obtenida con `SetupDiEnumDeviceInfo` ya contiene el campo `DevInst` (`DEVINST = u32`). No se requiere ninguna llamada adicional para mapear entre SetupAPI y Configuration Manager.
2. Relaciones Jerárquicas (`CM_Get_Parent`, `CM_Get_Child`, `CM_Get_Sibling`)
   - Permiten recorrer el árbol genealógico del bus (ej. identificar qué controladora PCI alberga determinado puerto USB o codec de audio).

---

### 3.3. SMBIOS y Tablas de Firmware (`GetSystemFirmwareTable`)

Los componentes como la **Placa Madre**, el **Firmware (BIOS/UEFI)** y los módulos de **Memoria RAM** no siempre están representados como dispositivos PnP con Hardware IDs tradicionales. Para estos componentes, la fuente oficial de máxima fidelidad en Windows es la tabla **SMBIOS (System Management BIOS)**.

#### Mecanismo de Consulta
- Función Win32: `GetSystemFirmwareTable(FirmwareTableProviderSignature, FirmwareTableID, pFirmwareTableBuffer, BufferSize) -> UINT`.
  - `FirmwareTableProviderSignature = b"RSMB"` ('RSMB' = Raw SMBIOS).
  - `FirmwareTableID = 0`.
  - Invocación inicial con `BufferSize = 0` para obtener el tamaño requerido en bytes.
  - Asignación de buffer en memoria y segunda invocación para volcar la tabla binaria cruda.
- **Estructura del Encabezado `RawSMBIOSData`:**
  - `Used20CallingMethod: u8`
  - `SMBIOSMajorVersion: u8` (Versión mayor: 2 o 3)
  - `SMBIOSMinorVersion: u8` (Versión menor)
  - `DmiRevision: u8`
  - `Length: u32` (Longitud total de los datos formateados y tablas de strings)
  - `SMBIOSTableData: [u8; ...]` (Buffer con las estructuras SMBIOS secuenciales)

#### Arquitectura del Parser SMBIOS Propio en Rust
Se implementará un parser nativo y robusto en Rust dentro de `infrastructure/hardware/smbios_reader.rs`, sin dependencias externas iniciales. El parser no tendrá límites artificiales de líneas y cumplirá con los siguientes estándares de robustez:
1. **Validación estricta de longitudes y límites:** Cada estructura SMBIOS comienza con un encabezado de 4 bytes (`Type: u8`, `Length: u8`, `Handle: u16`). Se valida que `Length >= 4` y que `offset + Length <= total_buffer_len`.
2. **Tratamiento de estructuras incompletas o truncadas:** Si el buffer finaliza abruptamente antes de completar una estructura o su tabla de cadenas, el parser aborta la lectura de forma segura devolviendo un error controlado o los datos recopilados hasta ese punto, sin producir pánico (`panic!`).
3. **Manejo de cadenas SMBIOS según especificación DMTF:**
   - La sección formateada de cada estructura es seguida por un conjunto de cadenas terminadas en null (`\0`).
   - El bloque completo de cadenas finaliza con un terminador doble null (`\0\0`).
   - Los campos numéricos en la estructura formateada son **índices basados en 1** hacia la tabla de cadenas. Un índice de valor `0` indica formalmente que la cadena no está presente.
   - Se valida que el índice solicitado no exceda la cantidad de cadenas encontradas en la tabla de la estructura.
4. **Soporte de Versiones SMBIOS (2.x y 3.x):** Reconoce campos condicionales añadidos en versiones recientes de la especificación DMTF (ej. capacidades de memoria mayores a 2 TB o velocidades en MT/s extendidas).
5. **Estructuras Requeridas Inicialmente:**
   - **Type 0 (BIOS Information):** Vendor, BIOS Version, BIOS Release Date.
   - **Type 1 (System Information):** Manufacturer, Product Name, Version, Serial Number, UUID.
   - **Type 2 (Baseboard Information):** Manufacturer, Product Name (Motherboard Model), Version, Serial Number.
   - **Type 17 (Memory Device):** Form Factor, Device Locator, Bank Locator, Memory Type (DDR4, DDR5), Speed (MT/s), Size (MB/GB), Manufacturer.
6. **Manejo de datos ausentes:** Toda información no provista por el fabricante del firmware se representará mediante `Option<T>` (`None`), prohibiéndose terminantemente inventar o asumir valores por defecto.

#### Alternativa en el Registro (Copia Volátil del Kernel)
Al arrancar, el kernel de Windows lee SMBIOS y vuelca sus valores de texto en la clave volátil de solo lectura:
`HKLM\HARDWARE\DESCRIPTION\System\BIOS`
- `BaseBoardManufacturer`, `BaseBoardProduct`, `BaseBoardVersion`, `BIOSVendor`, `BIOSVersion`, `BIOSReleaseDate`.
Y para la CPU en:
`HKLM\HARDWARE\DESCRIPTION\System\CentralProcessor\0`
- `ProcessorNameString`, `VendorIdentifier`, `Identifier`.
Esta vía servirá como mecanismo secundario de contingencia si `GetSystemFirmwareTable` no estuviera disponible (ej. entornos de preinstalación WinPE).

---

### 3.4. Instrucción CPUID y Topología del Procesador en Windows

Para caracterizar el procesador de forma completa, moderna y fiable, no se debe asumir que `CPUID` o `GetNativeSystemInfo` por sí solos brindan toda la información necesaria. Se combinan tres fuentes complementarias:

1. **Instrucción CPUID (`core::arch::x86_64::__cpuid` / `__cpuid_count`):**
   - `EAX = 0`: Vendor String ("AuthenticAMD" / "GenuineIntel").
   - `EAX = 1`: Family, Model, Stepping, Feature flags.
   - `EAX = 0x80000002..0x80000004`: Processor Brand String oficial completo ("AMD Ryzen 5 3600 6-Core Processor").
2. **`GetLogicalProcessorInformationEx` con `RelationProcessorCore`:**
   - API oficial de Windows recomendada para topología de núcleos.
   - Devuelve una lista de estructuras `SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX` con `Relationship = RelationProcessorCore`.
   - Permite determinar:
     - Cantidad exacta de **núcleos físicos**.
     - Cantidad de procesadores lógicos por núcleo (determinando con precisión si SMT / HyperThreading está activo mediante `PROCESSOR_CORE_RELATIONSHIP.Flags`).
     - Clase de eficiencia (`EfficiencyClass`), permitiendo distinguir entre Performance-cores (P-cores) y Efficient-cores (E-cores) en procesadores híbridos (Intel Alder Lake/Raptor Lake/Arrow Lake y AMD Zen 4c/5c).
3. **`GetActiveProcessorCount(ALL_PROCESSOR_GROUPS)`:**
   - API de Windows para consultar el número total de **procesadores lógicos activos** asignados al sistema operativo.
   - Soporta adecuadamente sistemas con múltiples grupos de procesadores (configuraciones de más de 64 hilos lógicos en estaciones de trabajo y servidores).

---

### 3.5. WMI (Windows Management Instrumentation) — Evaluación Técnica

Se evaluó WMI (`Win32_Processor`, `Win32_BaseBoard`, `Win32_VideoController`, etc.) en función de los requisitos arquitectónicos del proyecto:

#### Factores Técnicos Analizados:
1. **Sobrecarga de Inicialización y Arquitectura COM:** Requiere inicializar el runtime COM en el hilo (`CoInitializeEx`), negociar seguridad COM (`CoInitializeSecurity`), crear instancias del localizador `IWbemLocator`, autenticarse contra el namespace `root\cimv2` y convertir colecciones dinámicas de `VARIANT`/`BSTR` a tipos seguros de Rust.
2. **Dependencia del Servicio del Sistema y RPC:** Depende operativamente de que el servicio `winmgmt` (Windows Management Instrumentation) y el asignador de extremos RPC se encuentren en ejecución y en estado saludable.
3. **Resiliencia ante Corrupción del Repositorio:** El repositorio WMI (`%windir%\System32\wbem\Repository`) puede sufrir inconsistencias o corrupción en equipos de usuarios finales con fallos previos de disco o migraciones de sistema, haciendo que las consultas WQL fallen mientras que las APIs directas de Win32 siguen operando con normalidad.
4. **Políticas de Seguridad en Entornos Restringidos:** En contextos con directivas restrictivas de DCOM/RPC o sandboxes de seguridad (como se comprobó experimentalmente en la auditoría técnica con errores `CimException / Acceso no disponible`), el acceso a WMI puede verse bloqueado mientras que las APIs de Win32 operan sin impedimentos.
5. **Decisión Arquitectónica:** Se prioriza la implementación mediante **APIs Win32 directas (SetupAPI + CfgMgr32 + SMBIOS + CPUID/Topología)** por su independencia de servicios intermediarios, menor huella y robustez demostrada. WMI no se descarta de forma dogmática, sino que se mantiene como alternativa de estudio si futuros casos de uso requieren consultas de alto nivel no provistas por Win32, previa validación empírica con benchmarks.

---

## 4. Comparativa de Alternativas Técnicas

| Criterio | SetupAPI + CfgMgr32 + SMBIOS + Topología (Propuesta) | WMI / CIM | PowerShell / Scripts Externos | Acceso Directo al Registro (`HKLM\SYSTEM`) |
| :--- | :--- | :--- | :--- | :--- |
| **Tiempo de Ejecución** | A validar mediante benchmarks en implementación | Sujeto a sobrecarga de inicialización COM/RPC | Sujeto a sobrecarga de inicio de CLR/.NET | Rápido (lectura directa de hives) |
| **Consumo de Memoria** | Buffers binarios directos en Rust | Runtime COM + objetos VARIANT en memoria | Proceso secundario completo + CLR | Buffers de memoria para valores del registro |
| **Requisito de Privilegios** | Usuario estándar (Sin elevación) | Usuario estándar (requiere RPC/DCOM habilitado) | Puede requerir políticas de ejecución específicas | Usuario estándar (solo lectura) |
| **Riqueza de Datos PnP** | Completa (Hardware IDs, INF, versión, fecha, problem codes) | Incompleta en detalles específicos de archivos INF | Depende de los cmdlets y WMI subyacente | Fragmentada, requiere interpretar estructuras binarias no documentadas |
| **Fidelidad y Estabilidad** | APIs oficiales de drivers estables desde Windows 2000/Vista | Sujeto a la estabilidad del repositorio Winmgmt | Dependiente de la versión de PowerShell instalada | Esquema interno no garantizado como contrato contractual |
| **Seguridad de Memoria** | Encapsulable con tipos estrictos en Rust | Manejo complejo de punteros COM BSTR | Riesgo de inyección de comandos en invocaciones | Seguro pero propenso a cambios de schema |

---

## 5. Modelo de Dominio Propuesto

El modelo de dominio residirá en `src-tauri/src/domain/` y constará de entidades puras y objetos de valor inmutables, con estricta distinción entre **datos obtenidos directamente**, **datos inferidos** y **datos no disponibles**.

```text
domain/
├── mod.rs
├── entities/
│   ├── mod.rs
│   ├── hardware_device.rs       # Entidad central: Dispositivo PnP detectado
│   ├── processor.rs             # Entidad: Procesador del sistema y topología
│   ├── motherboard.rs           # Entidad: Placa madre, BIOS y memorias
│   └── hardware_inventory.rs    # Agregado raíz inmutable con timestamp
├── value_objects/
│   ├── mod.rs
│   ├── device_nature.rs         # Naturaleza: Physical, Virtual, Software, Unknown
│   ├── device_instance_id.rs    # Identificador de instancia PnP validado
│   ├── hardware_id.rs           # Identificador tipado (PCI, USB, HDAUDIO, ACPI, Unrecognized)
│   ├── device_class.rs          # Clasificación semántica del dispositivo
│   ├── device_status.rs         # Estado operativo y problema PnP explícito
│   └── driver_info.rs           # Información del controlador actual
└── errors/
    ├── mod.rs                   # DomainError
    └── hardware_error.rs        # Errores específicos de hardware
```

### 5.1. Objetos de Valor (Value Objects)

#### `DeviceNature` (Naturaleza del Dispositivo)
Diferenciación conservadora entre hardware físico y componentes virtuales o de software:
```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum DeviceNature {
    /// Dispositivo respaldado por hardware físico real conectado a un bus (PCI, USB físico, etc.).
    Physical,
    /// Dispositivo emulado o virtualizado (ej. adaptadores VPN virtuales, tarjetas de red Hyper-V).
    Virtual,
    /// Dispositivo provisto puramente por controladores de software o servicios del sistema.
    Software,
    /// No existe evidencia suficiente para determinar con certeza su naturaleza física o virtual.
    Unknown,
}
```
*Regla de clasificación:* **No se utilizará únicamente el prefijo de enumerador (`ROOT\` o `SWD\`) para inferir la naturaleza**. Se evaluarán de forma combinada el enumerador de bus, las características del driver (`DEVPKEY_Device_EnumeratorName`), la jerarquía de dispositivos (`DEVPKEY_Device_Parent`) y la presencia de Hardware IDs estándar de bus físico. En caso de ambigüedad, se clasificará conservadoramente como `DeviceNature::Unknown`.

#### `HardwareId`
Representa un identificador de hardware. **Conserva siempre la cadena original recibida del sistema operativo** (`raw`), permitiendo además el parseo estructurado de sus campos cuando corresponda:
```rust
#[derive(Debug, Clone, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum HardwareId {
    Pci {
        raw: String,
        vendor_id: u16,                // VEN_10DE (ej. NVIDIA)
        device_id: u16,                // DEV_1F08 (ej. RTX 2060)
        subsystem_vendor: Option<u16>, // SUBSYS_1043... (ej. ASUS)
        subsystem_device: Option<u16>,
        revision: Option<u8>,
    },
    Usb {
        raw: String,
        vendor_id: u16,                // VID_0D8C
        product_id: u16,               // PID_0012
        revision: Option<u16>,
        interface: Option<u8>,         // MI_00
    },
    HdAudio {
        raw: String,
        vendor_id: u16,                // VEN_10EC
        device_id: u16,                // DEV_0887
        subsystem_id: Option<u32>,
        revision: Option<u16>,
    },
    Acpi {
        raw: String,
        hid: String,                   // Hardware ID ACPI (ej. "AuthenticAMD_...")
    },
    /// Identificador original conservado intacto cuando no se ajusta a un patrón conocido.
    Unrecognized {
        raw: String,
    },
}
```

#### `DeviceClass`
Clasificación semántica del dispositivo para filtrado y presentación:
```rust
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
pub enum DeviceClass {
    Display,             // GPU / Adaptador de pantalla
    Network,             // Ethernet, Wi-Fi, Bluetooth
    Audio,               // Controladores de audio (MEDIA)
    AudioEndpoint,       // Entradas/salidas de sonido (micrófono, altavoces)
    Storage,             // Controladoras NVMe/SATA, unidades de almacenamiento
    UsbController,       // Controladoras host xHCI y Hubs USB
    Processor,           // Nodos de procesador PnP
    MotherboardResource, // Puentes PCI, recursos ACPI de placa
    SystemDevice,        // Temporizadores, buses y dispositivos del sistema
    Input,               // Teclados, mouse, dispositivos HID
    Unknown,             // Dispositivos sin clasificar o con clase no reconocida
}
```

#### `DeviceStatus`
Refleja el estado operativo real según Configuration Manager, conservando los datos originales de estado:
```rust
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DeviceStatus {
    /// Indica si el flag DN_STARTED está presente en la máscara de estado.
    pub is_started: bool,
    /// Indica si el flag DN_HAS_PROBLEM está activo.
    pub has_problem: bool,
    /// Código numérico de problema PnP reportado (0 si no hay problema).
    pub problem_code: u32,
    /// Descripción técnica legible del problema (si aplica).
    pub problem_description: Option<String>,
    /// Valor entero bruto devuelto por CM_Get_DevNode_Status para StatusFlags.
    pub raw_status_flags: u32,
    /// Valor entero bruto devuelto por CM_Get_DevNode_Status para ProblemCode.
    pub raw_problem_code: u32,
}
```

#### `DriverInfo`
Representa el controlador asignado actualmente al dispositivo:
```rust
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DriverInfo {
    pub inf_name: String,        // ej. "oem4.inf" o "cpu.inf"
    pub version: String,         // ej. "32.0.15.6614"
    pub date: Option<String>,    // ISO 8601 YYYY-MM-DD
    pub provider: String,        // ej. "NVIDIA", "Advanced Micro Devices"
    pub description: String,     // Nombre descriptivo asignado por el INF
}
```

### 5.2. Entidades Principales

#### `HardwareDevice`
Entidad que modela un dispositivo PnP individual detectado:
- `instance_id: DeviceInstanceId` (Identidad única e inmutable del dispositivo en el árbol PnP).
- `name: String` (Nombre descriptivo legible obtenido de `DEVPKEY_Device_DeviceDesc` o `DEVPKEY_Device_FriendlyName`).
- `friendly_name: Option<String>`.
- `manufacturer: Option<String>`.
- `class: DeviceClass`.
- `class_guid: Option<String>`.
- `nature: DeviceNature` (Physical, Virtual, Software, Unknown).
- `hardware_ids: Vec<HardwareId>` (Lista ordenada de identificadores con datos brutos y estructurados).
- `compatible_ids: Vec<String>`.
- `status: DeviceStatus` (Estado con flags brutos y códigos de problema explícitos).
- `driver: Option<DriverInfo>` (Controlador instalado, `None` si el dispositivo carece de driver).
- `parent_instance_id: Option<String>`.

#### `ProcessorInfo`
Entidad con la información del procesador y su topología física/lógica:
- `name: String` (Marca y modelo comercial oficial devuelto por CPUID).
- `vendor: String` (ej. "AuthenticAMD").
- `architecture: String` (ej. "x86_64" o "ARM64").
- `physical_cores: u32` (Núcleos físicos reales obtenidos con `RelationProcessorCore`).
- `logical_processors: u32` (Procesadores lógicos activos vía `GetActiveProcessorCount`).
- `efficiency_classes_present: bool` (Indica si existen múltiples clases de eficiencia en arquitecturas híbridas).
- `base_clock_mhz: Option<u32>`.
- `max_clock_mhz: Option<u32>`.
- `socket: Option<String>`.
- `features: Vec<String>` (Extensiones soportadas por el silicio: SSE, AVX, etc.).

#### `MotherboardInfo`
Entidad que describe la placa base, firmware y memorias:
- `manufacturer: String` (ej. "ASUSTeK COMPUTER INC.").
- `product_name: String` (ej. "TUF GAMING B450M-PLUS II").
- `version: String` (ej. "Rev X.0x").
- `serial_number: Option<String>`.
- `bios_vendor: String` (ej. "American Megatrends Inc.").
- `bios_version: String` (ej. "4655").
- `bios_release_date: Option<String>`.
- `memory_devices: Vec<MemoryDeviceInfo>` (Módulos detectados vía SMBIOS Type 17).
- `chipset_hint: Option<String>` (Inferencia informativa de chipset basada en puentes PCI presentes).

#### `HardwareInventory` (Agregado Raíz)
Contenedor inmutable que consolida todo el resultado de un escaneo de hardware:
- `timestamp: u64` (Epoch Unix en milisegundos).
- `processor: ProcessorInfo`.
- `motherboard: MotherboardInfo`.
- `devices: Vec<HardwareDevice>` (Inventario técnico completo sin exclusiones arbitrarias).
- `summary: InventorySummary` (Conteo por categorías, desglose por naturaleza física/virtual y conteo de problemas).

---

## 6. Diseño de Application Layer

La capa de aplicación orquesta la recopilación de datos a través de contratos abstractos (puertos).

### 6.1. Contrato del Puerto (`HardwareScannerPort`)

Ubicado en `src-tauri/src/application/ports/hardware_scanner.rs`:
```rust
use crate::domain::entities::hardware_inventory::HardwareInventory;
use crate::domain::errors::DomainError;

/// Opciones de configuración para el análisis de hardware
#[derive(Debug, Clone)]
pub struct ScanOptions {
    /// Si es true, enumera únicamente dispositivos físicamente o lógicamente presentes (DIGCF_PRESENT).
    /// El escaneo predeterminado siempre tiene este valor en true.
    pub present_only: bool,
}

impl Default for ScanOptions {
    fn default() -> Self {
        Self {
            present_only: true, // Decisión aprobada: por defecto solo dispositivos presentes
        }
    }
}

/// Contrato para el adaptador de escaneo de hardware del sistema operativo.
pub trait HardwareScannerPort: Send + Sync {
    /// Ejecuta el análisis completo del hardware del equipo.
    fn scan_inventory(&self, options: &ScanOptions) -> Result<HardwareInventory, DomainError>;
}
```

### 6.2. Caso de Uso: `ScanHardwareUseCase`

Ubicado en `src-tauri/src/application/use_cases/scan_hardware.rs`:

```rust
pub struct ScanHardwareUseCase<S: HardwareScannerPort> {
    scanner: S,
}

impl<S: HardwareScannerPort> ScanHardwareUseCase<S> {
    pub fn new(scanner: S) -> Self {
        Self { scanner }
    }

    pub fn execute(&self, options: ScanOptions) -> Result<HardwareInventory, DomainError> {
        // 1. Invocación del scanner a través del puerto desacoplado
        let inventory = self.scanner.scan_inventory(&options)?;
        
        // 2. Validación de integridad básica de negocio
        if inventory.devices.is_empty() {
            return Err(DomainError::InternalError(
                "El inventario no devolvió ningún dispositivo del sistema".to_string()
            ));
        }
        
        Ok(inventory)
    }
}
```

### 6.3. Manejo de Concurrencia y Resiliencia
- **Single-Flight Scan:** Para evitar saturar las llamadas al sistema operativo si el usuario pulsa repetidamente el botón de escaneo, la capa de presentación o aplicación mantendrá un candado no bloqueante (`tokio::sync::Mutex`). Si un análisis ya se encuentra en ejecución, las solicitudes subsiguientes esperarán el resultado en vuelo.
- **Resiliencia ante Errores Parciales:** La falla al leer una propiedad secundaria de un nodo no aborta la enumeración global. Se registra el fallo y se continúa con el siguiente dispositivo, garantizando que el inventario se construya con toda la información recuperable.
- **Cancelación:** Se evaluará un `CancellationToken` en fases posteriores si los benchmarks indican necesidad de interrumpir escaneos prolongados; en la versión inicial síncrona dentro del worker pool, el ciclo completará naturalmente.

---

## 7. Diseño de Infrastructure Layer

La capa de infraestructura albergará las implementaciones de los puertos utilizando las APIs nativas de Windows.

```text
infrastructure/
├── mod.rs
└── hardware/
    ├── mod.rs
    ├── windows_scanner.rs         # Implementación de HardwareScannerPort
    ├── pnp_enumerator.rs          # SetupAPI HDEVINFO y SP_DEVINFO_DATA
    ├── property_reader.rs         # SetupDiGetDevicePropertyW (DEVPKEYs)
    ├── devnode_status_reader.rs   # CfgMgr32 CM_Get_DevNode_Status
    ├── smbios_reader.rs           # Parser binario robusto de GetSystemFirmwareTable
    └── cpu_info_reader.rs         # CPUID + GetLogicalProcessorInformationEx + GetActiveProcessorCount
```

### 7.1. Responsabilidades de Subcomponentes

1. `PnpDeviceEnumerator`:
   - Gestiona de forma segura el ciclo de vida del handle `HDEVINFO` asegurando la llamada a `SetupDiDestroyDeviceInfoList` mediante RAII (`Drop`).
   - Itera con `SetupDiEnumDeviceInfo` devolviendo structs `SP_DEVINFO_DATA`.
   - Aplica el flag `DIGCF_PRESENT` cuando `options.present_only` sea verdadero.
2. `PnpPropertyReader`:
   - Encapsula la gestión de buffers dinámicos para `SetupDiGetDevicePropertyW`.
   - Mapea los tipos binarios (`DEVPROP_TYPE_STRING`, `DEVPROP_TYPE_STRING_LIST`, `DEVPROP_TYPE_UINT32`, `DEVPROP_TYPE_FILETIME`) a tipos idiomáticos de Rust (`String`, `Vec<String>`, `u32`, `SystemTime`).
3. `DevnodeStatusReader`:
   - Invoca `CM_Get_DevNode_Status` pasando `dev_info_data.DevInst`.
   - Extrae `StatusFlags` y `ProblemCode`, mapeándolos a `DeviceStatus` sin asumir que `DN_STARTED` implica ausencia de problemas.
4. `SmbiosReader`:
   - Llama a `GetSystemFirmwareTable(b"RSMB", 0, ...)`.
   - Implementa el parser binario robusto que valida longitudes, comprueba límites de memoria, procesa cadenas delimitadas por null y parsea las estructuras Type 0, Type 1, Type 2 y Type 17.
5. `CpuInfoReader`:
   - Ejecuta `__cpuid` para extraer el Brand String oficial, vendor string y flags de microcódigo.
   - Invoca `GetLogicalProcessorInformationEx(RelationProcessorCore, ...)` para el cómputo de núcleos físicos reales y relaciones SMT.
   - Invoca `GetActiveProcessorCount(ALL_PROCESSOR_GROUPS)` para el recuento de procesadores lógicos activos.

---

## 8. Diseño de Presentation Layer

### 8.1. Comando Tauri: `scan_hardware`

Ubicado en `src-tauri/src/presentation/commands/hardware.rs`:
```rust
#[tauri::command]
pub async fn scan_hardware(
    options: Option<ScanOptionsDto>,
) -> Result<HardwareInventoryDto, CommandErrorDto> {
    // Se ejecuta en el pool de tareas bloqueantes de Tokio para no detener el reactor
    tokio::task::spawn_blocking(move || {
        let scanner = WindowsHardwareScanner::new();
        let use_case = ScanHardwareUseCase::new(scanner);
        let domain_options = options.map(Into::into).unwrap_or_default();
        
        let inventory = use_case.execute(domain_options)
            .map_err(CommandErrorDto::from)?;
            
        Ok(HardwareInventoryDto::from(inventory))
    })
    .await
    .map_err(|join_err| CommandErrorDto::internal(join_err.to_string()))?
}
```

### 8.2. DTOs de Presentación (`src-tauri/src/presentation/dto/hardware.rs`)

Estructuras diseñadas para una serialización JSON óptima y consumo directo en TypeScript:
- `HardwareInventoryDto`: Timestamp, CPU, Motherboard, lista de dispositivos, resumen estadístico.
- `HardwareDeviceDto`: Id, nombre, fabricante, clase, naturaleza (`Physical`, `Virtual`, `Software`, `Unknown`), estado (con flags y código de problema), lista de hardware IDs, objeto driver opcional.
- `ProcessorDto`: Marca, núcleos físicos, procesadores lógicos, arquitectura, flags.
- `MotherboardDto`: Fabricante, modelo, versión, datos del BIOS, módulos de memoria.
- `DriverInfoDto`: Nombre INF, versión, fecha, proveedor.
- `CommandErrorDto`: `{ code: String, message: String, details: Option<String> }`.

---

## 9. Contrato de Comunicación con React

### 9.1. Tipos TypeScript (`src/shared/types/hardware.ts`)

```typescript
export type DeviceNature = "Physical" | "Virtual" | "Software" | "Unknown";

export type DeviceClass =
  | "Display"
  | "Network"
  | "Audio"
  | "AudioEndpoint"
  | "Storage"
  | "UsbController"
  | "Processor"
  | "MotherboardResource"
  | "SystemDevice"
  | "Input"
  | "Unknown";

export interface DeviceStatus {
  isStarted: boolean;
  hasProblem: boolean;
  problemCode: number;
  problemDescription: string | null;
  rawStatusFlags: number;
  rawProblemCode: number;
}

export interface DriverInfo {
  infName: string;
  version: string;
  date: string | null;
  provider: string;
  description: string;
}

export interface HardwareDevice {
  instanceId: string;
  name: string;
  friendlyName: string | null;
  manufacturer: string | null;
  deviceClass: DeviceClass;
  nature: DeviceNature;
  hardwareIds: string[];
  compatibleIds: string[];
  status: DeviceStatus;
  driver: DriverInfo | null;
}

export interface ProcessorInfo {
  name: string;
  vendor: string;
  architecture: string;
  physicalCores: number;
  logicalProcessors: number;
  efficiencyClassesPresent: boolean;
  baseClockMhz: number | null;
  maxClockMhz: number | null;
  socket: string | null;
  features: string[];
}

export interface MemoryDeviceInfo {
  deviceLocator: string;
  bankLocator: string | null;
  memoryType: string;
  speedMts: number | null;
  sizeBytes: number | null;
  manufacturer: string | null;
}

export interface MotherboardInfo {
  manufacturer: string;
  productName: string;
  version: string;
  biosVendor: string;
  biosVersion: string;
  biosReleaseDate: string | null;
  memoryDevices: MemoryDeviceInfo[];
}

export interface HardwareInventory {
  timestamp: number;
  processor: ProcessorInfo;
  motherboard: MotherboardInfo;
  devices: HardwareDevice[];
  totalDevices: number;
  devicesWithIssues: number;
}

export interface ScanOptions {
  presentOnly?: boolean;
}
```

### 9.2. Servicio en Frontend (`src/services/tauri/hardware.ts`)

```typescript
import { invoke } from "@tauri-apps/api/core";
import type { HardwareInventory, ScanOptions } from "../../shared/types/hardware";

export async function scanHardware(options?: ScanOptions): Promise<HardwareInventory> {
  return await invoke<HardwareInventory>("scan_hardware", { options });
}
```

### 9.3. Separación entre Inventario Técnico y Presentación Visual (`src/features/hardware/`)

El frontend respetará la separación estricta entre el inventario técnico completo y las vistas ofrecidas al usuario:
- **Inventario Técnico:** Contiene todos los dispositivos reportados por el backend (incluyendo aquellos con naturaleza `Virtual`, `Software` o `Unknown`).
- **Presentación Visual:**
  - Pestaña / Vista Predeterminada: Muestra los componentes de hardware físico relevantes para controladores (GPUs, placas de red físicas, controladores de audio, almacenamiento, etc.).
  - Pestaña / Filtro "Dispositivos del Sistema y Software": Permite al usuario inspeccionar interfaces virtuales, dispositivos de software o recursos del sistema sin contaminar la vista principal de actualización de drivers.
  - Vistas Fluent UI 9:
    - `HardwareOverview`: Tarjetas de resumen con CPU, GPU, Motherboard, RAM y alertas de dispositivos con problemas (`hasProblem === true`).
    - `DeviceTreeList`: Árbol clasificado por `DeviceClass` y filtrable por `DeviceNature` y estado.
    - `DeviceDetailDrawer`: Panel lateral para inspección de Hardware IDs originales, archivos `.inf` y códigos de problema.

---

## 10. Consideraciones de Seguridad

DriverPilot se diseña con una política estricta de **cero riesgo para el sistema operativo**:

1. **Sin Solicitud de Privilegios Administrativos (Elevation-Free):** Todas las APIs seleccionadas (`SetupDiGetClassDevsW`, `SetupDiGetDevicePropertyW`, `CM_Get_DevNode_Status`, `GetSystemFirmwareTable`, `CPUID`, `GetLogicalProcessorInformationEx`, `GetActiveProcessorCount`) son plenamente ejecutables en contexto de **usuario estándar**. No se dispara el diálogo UAC ni se eleva el proceso de la aplicación.
2. **Operación Estrictamente de Solo Lectura:** El módulo no escribe en el Registro de Windows, no modifica servicios, no instala ni desinstala controladores ni altera la configuración del sistema operativo.
3. **Validación y Sanitización de Cadenas:** Se tratan las cadenas devueltas por el firmware y controladores como datos no confiables. Se aplica sanitización contra caracteres nulos embebidos y trimming de espacios en blanco.
4. **No Uso de Nombres Descriptivos para Búsquedas Críticas:** El nombre comercial de un dispositivo es volátil y potencialmente genérico. Las decisiones de compatibilidad se basarán exclusivamente en identificadores inmutables de hardware (`VEN_XXXX&DEV_XXXX&SUBSYS_XXXXXXXX`).
5. **No Recolección de Datos Personales:** No se transmiten nombres de usuario ni datos de telemetría personal.

---

## 11. Consideraciones de Rendimiento y Metodología de Validación

1. **Descarga Asíncrona (`tokio::task::spawn_blocking`):**
   Las llamadas de Win32 son síncronas por diseño del sistema operativo. Se ejecutan en el pool de tareas bloqueantes de Tokio para garantizar que nunca bloqueen el bucle de eventos de Tauri ni provoquen caídas de frames en React.
2. **Iniciación Bajo Demanda:**
   El escaneo de hardware nunca se ejecutará automáticamente al iniciar la aplicación. Se iniciará únicamente cuando el usuario lo solicite expresamente mediante el botón correspondiente.
3. **Validación Empírica de Rendimiento (Compromiso Metodológico):**
   - No se establecen afirmaciones a priori sobre tiempos de ejecución (< 50 ms) o factores comparativos contra WMI.
   - Los tiempos de ejecución de cada componente (`SetupAPI`, `SMBIOS`, `CPUID/Topología`) se medirán formalmente en la fase de implementación mediante benchmarks reproducibles (`criterion` / `std::time::Instant`), registrando latencias reales en distintos perfiles de hardware (sistemas portátiles, equipos de escritorio y máquinas virtuales).

---

## 12. Compatibilidad con el Hardware de Referencia

Durante la auditoría técnica preliminar en la máquina de desarrollo, se comprobaron empíricamente los dispositivos reales de referencia:

| Componente | Especificación Real | Identificador Observado en Sistema | Mecanismo de Detección Primario |
| :--- | :--- | :--- | :--- |
| **Motherboard** | ASUS TUF Gaming B450M-PLUS II | `BaseBoardManufacturer: ASUSTeK COMPUTER INC.`<br>`BaseBoardProduct: TUF GAMING B450M-PLUS II`<br>`BaseBoardVersion: Rev X.0x` | SMBIOS Type 2 (`GetSystemFirmwareTable`) / Fallback `HKLM\...\BIOS` |
| **BIOS** | AMI UEFI BIOS v4655 | `BIOSVendor: American Megatrends Inc.`<br>`BIOSVersion: 4655`<br>`BIOSReleaseDate: 08/19/2026` | SMBIOS Type 0 (`GetSystemFirmwareTable`) / Fallback `HKLM\...\BIOS` |
| **CPU** | AMD Ryzen 5 3600 | `ProcessorNameString: AMD Ryzen 5 3600 6-Core Processor`<br>`VendorIdentifier: AuthenticAMD`<br>`Identifier: AMD64 Family 23 Model 113 Stepping 0`<br>12 Procesadores lógicos (`ACPI\AuthenticAMD...\_0` a `\_b`) | `CPUID` (Brand string) + `GetLogicalProcessorInformationEx` (6 Cores) + `GetActiveProcessorCount` (12 Threads) |
| **GPU** | NVIDIA GeForce RTX 2060 (6 GB) | `PCI\VEN_10DE&DEV_1F08&SUBSYS_1311196E&REV_A1`<br>Controlador: `oem4.inf`<br>Class: `Display` | SetupAPI (`DIGCF_PRESENT`) + DEVPKEY |
| **Ethernet** | Realtek PCIe GbE Family Controller | `PCI\VEN_10EC&DEV_8168&SUBSYS_86771043&REV_15`<br>(Subsystem 1043 = ASUSTeK)<br>Controlador: `rtcx21x64.inf`<br>Class: `Net` | SetupAPI (`DIGCF_PRESENT`) + DEVPKEY |
| **Audio** | Realtek HD Audio Onboard + Audio NVIDIA | `HDAUDIO\FUNC_01&VEN_10EC&DEV_0887&SUBSYS_10438760`<br>`HDAUDIO\FUNC_01&VEN_10DE&DEV_0093&SUBSYS_196E1311` | SetupAPI (Class `MEDIA`) + DEVPKEY |
| **Controladoras USB** | AMD Chipset xHCI + AMD CPU xHCI + NVIDIA Type-C | `PCI\VEN_1022&DEV_43D5` (B450 Promontory xHCI)<br>`PCI\VEN_1022&DEV_149C` (Matisse SoC xHCI)<br>`PCI\VEN_10DE&DEV_1ADA` (NVIDIA xHCI) | SetupAPI (Class `USB`) + DEVPKEY |

---

## 13. Plan de Pruebas

El plan de pruebas garantiza la fiabilidad del módulo antes de llegar a producción:

### 13.1. Pruebas Unitarias de Dominio (Automatizadas en CI)
- **Parsing de Hardware IDs:**
  - Test con cadenas reales de PCI (`PCI\VEN_10DE&DEV_1F08&SUBSYS_1311196E&REV_A1`), verificando extracción de `vendor_id = 0x10DE`, `device_id = 0x1F08`, etc.
  - Test con cadenas USB (`USB\VID_0D8C&PID_0012&MI_00`), verificando `vendor_id = 0x0D8C`, `product_id = 0x0012`, `interface = 0`.
  - Test con identificadores no reconocidos, comprobando que se preserven íntegros mediante `HardwareId::Unrecognized { raw }` sin pánico (`panic!`).
- **Lógica de Estado (`DeviceStatus`):**
  - Mapeo de `DN_STARTED` en ausencia de `DN_HAS_PROBLEM`.
  - Comprobación de que `DN_STARTED` combinado con `DN_HAS_PROBLEM` reporta `has_problem: true` y el `problem_code` exacto.
  - Mapeo específico de códigos PnP: `CM_PROB_NOT_CONFIGURED` (1), `CM_PROB_FAILED_INSTALL` (28) y `CM_PROB_FAILED_POST_START` (43).
- **Pruebas del Parser SMBIOS:**
  - Test con buffer binario SMBIOS sintético válido (Type 0, Type 1, Type 2, Type 17).
  - Test con buffer truncado o incompleto (longitud menor que la cabecera).
  - Test con tabla de strings malformada (sin terminador null doble `\0\0`).
  - Test con índices de string fuera de rango (retorno de `None`).

### 13.2. Pruebas del Caso de Uso (Con Mocks en Memoria)
- Creación de un `MockHardwareScanner` que implemente `HardwareScannerPort`.
- Validación del flujo de `ScanHardwareUseCase` garantizando la propagación correcta de errores y el cálculo del resumen estadístico.

### 13.3. Pruebas de Infraestructura (Integración en Windows Real)
- **Validación contra Windows 11 Real:**
  - Ejecución del enumerador en el equipo de referencia.
  - Verificación de que se descubran los dispositivos esperados con sus Hardware IDs válidos.
- **Prueba de Dispositivos con Falla:**
  - Verificación del comportamiento del sistema ante dispositivos deshabilitados o con controladores desinstalados (Códigos 1, 28 y 43).
- **Medición de Benchmarks:**
  - Registro empírico y reproducible del tiempo de ejecución total del escaneo.

---

## 14. Estructura de Archivos Propuesta para la Implementación

Una vez autorizada la fase de desarrollo, la estructura de archivos se distribuirá de la siguiente manera:

```text
src-tauri/src/
├── domain/
│   ├── entities/
│   │   ├── mod.rs
│   │   ├── hardware_device.rs
│   │   ├── processor.rs
│   │   ├── motherboard.rs
│   │   └── hardware_inventory.rs
│   ├── value_objects/
│   │   ├── mod.rs
│   │   ├── device_nature.rs
│   │   ├── device_instance_id.rs
│   │   ├── hardware_id.rs
│   │   ├── device_class.rs
│   │   ├── device_status.rs
│   │   └── driver_info.rs
│   └── errors/
│       ├── mod.rs
│       └── hardware_error.rs
│
├── application/
│   ├── ports/
│   │   ├── mod.rs
│   │   └── hardware_scanner.rs
│   └── use_cases/
│       ├── mod.rs
│       └── scan_hardware.rs
│
├── infrastructure/
│   └── hardware/
│       ├── mod.rs
│       ├── windows_scanner.rs
│       ├── pnp_enumerator.rs
│       ├── property_reader.rs
│       ├── devnode_status_reader.rs
│       ├── smbios_reader.rs
│       └── cpu_info_reader.rs
│
└── presentation/
    ├── commands/
    │   ├── mod.rs
    │   └── hardware.rs
    └── dto/
        ├── mod.rs
        └── hardware.rs

src/
├── shared/
│   └── types/
│       └── hardware.ts
├── services/
│   └── tauri/
│       ├── index.ts
│       └── hardware.ts
└── features/
    └── hardware/
        ├── hooks/
        │   └── useHardwareScan.ts
        └── components/
            ├── HardwareOverview.tsx
            └── DeviceTree.tsx
```

---

## 15. Decisiones Arquitectónicas y Justificación (ADRs)

### ADR-001: Selección de APIs Win32 Directas para el Núcleo de Detección
- **Contexto:** Se requiere inventariar los dispositivos y el firmware del equipo con alta estabilidad y sin dependencias de servicios intermediarios.
- **Decisión:** Implementar la detección primaria mediante SetupAPI + CfgMgr32 + SMBIOS binario (`GetSystemFirmwareTable`) + CPUID y APIs de topología.
- **Justificación:** Estas APIs operan directamente sobre el kernel de Windows en modo usuario sin requerir elevación, no dependen del servicio `winmgmt` ni del subsistema COM/DCOM, y son resistentes a fallos en el repositorio WMI.

### ADR-002: Uso del Unified Device Property Model (`SetupDiGetDevicePropertyW`)
- **Contexto:** En SetupAPI conviven la función heredada `SetupDiGetDeviceRegistryPropertyW` (`SPDRP_*`) y la moderna `SetupDiGetDevicePropertyW` (`DEVPKEY_*`).
- **Decisión:** Emplear exclusivamente `SetupDiGetDevicePropertyW`.
- **Justificación:** Expone de forma directa la fecha y versión del driver, el nombre del archivo `.inf` en el Driver Store y el código de problema PnP en un modelo tipado y oficial.

### ADR-003: Aislamiento Estricto del Dominio Respecto a Tipos Nativos
- **Contexto:** Las funciones de Windows devuelven tipos de C (`HDEVINFO`, `DEVINST`, `SP_DEVINFO_DATA`, `FILETIME`, buffers UTF-16).
- **Decisión:** Ningún tipo nativo del Windows SDK puede cruzar hacia `Domain` o `Application`.
- **Justificación:** Mantiene la lógica de negocio testeable de forma pura mediante mocks en cualquier entorno y previene que cambios en el SDK de Windows afecten al dominio.

### ADR-004: Inmutabilidad del Agregado `HardwareInventory`
- **Contexto:** El inventario representa una captura estática del estado del hardware en un instante temporal específico.
- **Decisión:** `HardwareInventory` se modela como una estructura inmutable con su respectivo timestamp.
- **Justificación:** Evita condiciones de carrera y permite mantener historiales para auditoría de cambios.

### ADR-005: Ejecución No Bloqueante en Tauri (`tokio::task::spawn_blocking`)
- **Contexto:** Las llamadas C de Win32 son de ejecución síncrona.
- **Decisión:** El comando `scan_hardware` traslada el trabajo al pool de tareas bloqueantes de Tokio.
- **Justificación:** Previene cualquier congelamiento del bucle de eventos de la interfaz de usuario en WebView2.

### ADR-006: Inclusión de Dispositivos Presentes por Defecto y Conservación de Dispositivos de Software
- **Contexto:** El usuario puede tener decenas de dispositivos virtuales/software y dispositivos históricos desconectados.
- **Decisión:** El escáner predeterminado filtrará por `DIGCF_PRESENT` (excluyendo dispositivos desconectados históricos). No obstante, conservará todos los dispositivos detectados en el inventario técnico clasificándolos en `DeviceNature` (Physical, Virtual, Software, Unknown), delegando en la capa de interfaz de usuario la separación visual de vistas.
- **Justificación:** Mantiene la integridad técnica del inventario sin sobrecargar la experiencia visual del usuario.

---

## 16. Riesgos y Limitaciones Conocidas

1. **Dispositivos de Chipset y Controladores INF Dummy:**
   - En placas madre modernas, muchos componentes de chipset (SMBus, LPC Controller, PCIe Root Ports) utilizan controladores INF que únicamente asignan nombres descriptivos en el registro sin binario `.sys`.
   - *Mitigación:* El modelo de dominio distinguirá controladores funcionales con archivo de servicio binario de meros descriptores INF informativos.
2. **Nombres Genéricos Asignados por Microsoft:**
   - Si un dispositivo carece de controlador específico, Windows le asigna un nombre genérico ("Dispositivo de High Definition Audio", "Controlador de bus serie universal USB").
   - *Mitigación:* Nunca utilizar el nombre descriptivo como criterio de búsqueda o catálogo; utilizar estrictamente la firma inmutable de `HardwareId (VEN_XXXX&DEV_XXXX)`.
3. **Periféricos USB de Desconexión Rápida:**
   - Si un dispositivo USB se desconecta durante el ciclo de enumeración, una consulta de propiedad puede fallar con `ERROR_NO_SUCH_DEVINST`.
   - *Mitigación:* Tolerancia a fallos: omitir o marcar como desconectado el dispositivo sin abortar el escaneo general.
4. **Disponibilidad de Tablas de Firmware:**
   - En ciertos entornos mínimos de recuperación o virtualización restringida, `GetSystemFirmwareTable('RSMB')` podría no estar disponible.
   - *Mitigación:* Se implementa un fallback de solo lectura contra `HKLM\HARDWARE\DESCRIPTION\System\BIOS`.

---

## 17. Bibliografía y Enlaces Oficiales

1. **Microsoft Learn — SetupAPI Device Information Sets:**
   - [Using Device Information Sets (Windows Drivers)](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-information-sets)
2. **Microsoft Learn — SetupDiGetClassDevsW:**
   - [SetupDiGetClassDevsW function (setupapi.h)](https://learn.microsoft.com/en-us/windows/win32/api/setupapi/nf-setupapi-setupdigetclassdevsw)
3. **Microsoft Learn — Unified Device Property Model:**
   - [Unified Device Property Model (Windows Drivers)](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/unified-device-property-model--windows-vista-and-later-)
   - [SetupDiGetDevicePropertyW function (setupapi.h)](https://learn.microsoft.com/en-us/windows/win32/api/setupapi/nf-setupapi-setupdigetdevicepropertyw)
4. **Microsoft Learn — Device Property Keys (DEVPKEY):**
   - [Device Properties (devpkey.h)](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/devpkey-device-deviceproperties)
5. **Microsoft Learn — Configuration Manager Functions:**
   - [CM_Get_DevNode_Status function (cfgmgr32.h)](https://learn.microsoft.com/en-us/windows/win32/api/cfgmgr32/nf-cfgmgr32-cm_get_devnode_status)
   - [Device Instance Status Flags and Problem Codes](https://learn.microsoft.com/en-us/windows-hardware/drivers/install/device-instance-status-flags)
6. **Microsoft Learn — Processor Topology:**
   - [GetLogicalProcessorInformationEx function (sysinfoapi.h)](https://learn.microsoft.com/en-us/windows/win32/api/sysinfoapi/nf-sysinfoapi-getlogicalprocessorinformationex)
   - [GetActiveProcessorCount function (winbase.h)](https://learn.microsoft.com/en-us/windows/win32/api/winbase/nf-winbase-getactiveprocessorcount)
   - [SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX structure (winnt.h)](https://learn.microsoft.com/en-us/windows/win32/api/winnt/ns-winnt-system_logical_processor_information_ex)
7. **Microsoft Learn — System Firmware Tables:**
   - [GetSystemFirmwareTable function (sysinfoapi.h)](https://learn.microsoft.com/en-us/windows/win32/api/sysinfoapi/nf-sysinfoapi-getsystemfirmwaretable)
8. **DMTF — System Management BIOS (SMBIOS) Reference Specification:**
   - [DMTF SMBIOS Specification v3.8.0](https://www.dmtf.org/standards/smbios)
9. **Microsoft Official Rust Bindings (`windows-rs`):**
   - [Microsoft windows crate documentation on docs.rs](https://docs.rs/windows/latest/windows/)
   - Módulos: `windows::Win32::Devices::DeviceAndDriverInstallation`, `windows::Win32::Devices::Properties`, `windows::Win32::Devices::ConfigurationManager`, `windows::Win32::System::SystemInformation`.
