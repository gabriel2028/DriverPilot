# DriverPilot — Diseño Técnico: Detección de Hardware Real

> **Estado:** Documento de referencia para la implementación de `feature/scan-hardware-impl`.  
> Este documento describe las decisiones técnicas, APIs utilizadas y contratos de datos para la detección de hardware nativo en Windows.

---

## 1. Objetivo

Implementar un motor de detección de hardware que consulte APIs nativas de Windows para obtener información real del equipo del usuario, sin simulaciones, sin datos de prueba y sin Windows Update.

La detección debe ser:

- Local (sin red)
- De solo lectura
- Tolerante a errores parciales
- Compatible con Windows 11
- Asíncrona desde la perspectiva del frontend

---

## 2. APIs de Windows Utilizadas

### 2.1 SetupAPI — Enumeración PnP

| Función | Propósito |
|---|---|
| `SetupDiGetClassDevsW` | Obtiene handle de conjunto de dispositivos |
| `SetupDiEnumDeviceInfo` | Itera sobre dispositivos del conjunto |
| `SetupDiGetDevicePropertyW` | Lee propiedades con GUIDs de propiedad modernos |
| `SetupDiGetDeviceRegistryPropertyW` | Lee propiedades del registro de dispositivos |
| `SetupDiGetDeviceInstanceIdW` | Obtiene el Instance ID único del dispositivo |
| `SetupDiDestroyDeviceInfoList` | Libera el handle del conjunto |

Flags de enumeración: `DIGCF_ALLCLASSES | DIGCF_PRESENT`  
Esto garantiza que solo se enumeran dispositivos presentes en el sistema, no históricos ni desconectados.

Propiedades recuperadas (cuando están disponibles):
- `DEVPKEY_Device_FriendlyName` / `DEVPKEY_Device_DeviceDesc`
- `DEVPKEY_Device_Manufacturer`
- `DEVPKEY_Device_Class` / `DEVPKEY_Device_ClassGuid`
- `DEVPKEY_Device_HardwareIds`
- `DEVPKEY_Device_CompatibleIds`
- `DEVPKEY_Device_LocationInfo`
- `DEVPKEY_Device_DriverVersion`
- `DEVPKEY_Device_DriverDate`
- `DEVPKEY_Device_DriverProvider`
- `DEVPKEY_Device_InstallState`

### 2.2 Configuration Manager — Estado de Nodos

| Función | Propósito |
|---|---|
| `CM_Get_DevNode_Status` | Obtiene flags de estado y código de problema |

Flags relevantes:
- `DN_HAS_PROBLEM`: indica presencia de código de error activo
- `DN_STARTED`: nodo iniciado correctamente
- `DN_DISABLED`: nodo deshabilitado

Códigos de problema conocidos (CM_PROB_*):

| Código | Constante | Descripción |
|---|---|---|
| 1 | CM_PROB_NOT_CONFIGURED | Sin controlador asignado |
| 10 | CM_PROB_FAILED_START | El controlador no pudo iniciarse |
| 22 | CM_PROB_DISABLED | Deshabilitado por usuario o sistema |
| 28 | CM_PROB_FAILED_INSTALL | Controlador no instalado |
| 43 | CM_PROB_FAILED_POST_START | Fallo posterior al inicio del controlador |

Los demás códigos se conservan con valor numérico sin descripción inventada.

### 2.3 CPUID — Identificación del Procesador

Implementación mediante instrucción `CPUID` en ensamblador inline o equivalente:
- Leaf 0: Fabricante (GenuineIntel, AuthenticAMD, etc.)
- Leaf 0x80000002–0x80000004: Brand string (nombre comercial completo)
- Leaf 1: Stepping, Model, Family

Topología del procesador:
- `GetLogicalProcessorInformationEx` con `RelationProcessorCore`
- `GetActiveProcessorCount(ALL_PROCESSOR_GROUPS)` para lógicos totales

### 2.4 SMBIOS — Memoria, Placa Base y BIOS

API: `GetSystemFirmwareTable(b'RSMB', 0, buffer, size)`

Tablas relevantes:

| Tipo | Contenido |
|---|---|
| Type 0 | BIOS: fabricante, versión, fecha |
| Type 1 | Sistema: fabricante, nombre, versión |
| Type 2 | Placa base: fabricante, producto |
| Type 17 | Módulos de memoria: capacidad, velocidad, tipo, banco |

Reglas de parsing:
- Verificar `entry_point_length` y límites de buffer antes de acceder a cualquier campo
- Las strings SMBIOS se indexan relativamente al inicio de la estructura + `length`
- Un índice de string 0 significa "no disponible"
- Si la longitud de estructura reportada es menor al offset del campo, el campo es "no disponible"

---

## 3. Arquitectura de Capas

```
Domain
├── hardware/
│   ├── device.rs          → HardwareDevice, DeviceStatus, DeviceClassification
│   ├── cpu.rs             → CpuInfo, CpuTopology
│   ├── memory.rs          → MemoryInfo, MemoryModule
│   ├── motherboard.rs     → MotherboardInfo, BiosInfo
│   └── scan_result.rs     → HardwareScanResult (agregador parcial)

Application
├── ports/
│   └── hardware_scanner.rs → trait HardwareScanner
└── use_cases/
    └── scan_hardware.rs    → ScanHardwareUseCase

Infrastructure
└── windows/
    ├── mod.rs
    ├── pnp.rs             → WindowsPnpAdapter (SetupAPI)
    ├── cpu.rs             → WindowsCpuAdapter (CPUID + GLPIEX)
    ├── memory.rs          → WindowsMemoryAdapter (SMBIOS Type 17)
    ├── smbios.rs          → parser SMBIOS raw
    └── devices.rs         → clasificador de dispositivos

Presentation
├── commands/
│   └── hardware.rs        → scan_hardware (Tauri command)
└── dto/
    └── hardware_dto.rs    → DTOs serializables
```

---

## 4. Clasificación de Dispositivos

La clasificación usa múltiples señales:

### Physical
- Clase PnP es hardware real (DiskDrive, Display, Net, USB, etc.)
- Hardware ID tiene VID/PID reales (patrón `VEN_`, `VID_`, `PCI\`, `USB\`)
- No tiene indicadores de virtualización conocidos

### Virtual
- Hardware ID o fabricante contiene marcas de VMware, VirtualBox, Hyper-V
- Clase es `System` con nombre que identifica emulación comprobada
- Múltiples señales coinciden

### Software
- Clase PnP es `SoftwareDevice`, `Processor` (filtros software), o similar
- Sin Hardware ID real

### Unknown
- Por defecto cuando no hay señales suficientes para clasificar

**Regla fundamental**: si hay duda, se usa `Unknown`. Nunca se descarta un dispositivo por no poder clasificarlo.

---

## 5. Contrato de Datos (DTOs Rust → TypeScript)

```typescript
interface HardwareScanResult {
  scan_timestamp: string;        // ISO 8601
  devices: HardwareDevice[];
  cpu: CpuInfo | null;
  memory: MemoryInfo | null;
  motherboard: MotherboardInfo | null;
  bios: BiosInfo | null;
  partial_errors: PartialError[];
}
```

Los campos `null` indican que la fuente falló o no devolvió datos, no que el hardware no exista.

---

## 6. Manejo de Errores

Cada adaptador retorna `Result<T, DetectionError>` o `Option<T>`.

El caso de uso agrega resultados parciales:
- Si PnP falla completamente → error controlado, otros campos pueden seguir
- Si SMBIOS falla → `memory`, `motherboard`, `bios` son `null`
- Si CPUID falla → `cpu` es `null`

Los errores parciales se acumulan en `partial_errors[]` y se exponen al frontend.

---

## 7. Restricciones

- NO usar Windows Update ni ninguna API relacionada
- NO elevar privilegios en esta fase
- NO transmitir datos fuera del equipo
- NO inventar valores cuando una API no devuelve datos
- NO descartar dispositivos por clasificación fallida
- NO bloquear el hilo principal de React
