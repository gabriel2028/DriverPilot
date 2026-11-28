# Arquitectura Base de DriverPilot

Este documento describe la arquitectura de software de **DriverPilot**, una aplicación de escritorio para Windows destinada a la detección de hardware, análisis de controladores instalados y gestión de actualizaciones desde fuentes oficiales de fabricantes.

---

## 1. Visión General y Patrón Arquitectónico

DriverPilot implementa una **Arquitectura por Capas (Layered Architecture) guiada por principios de Clean Architecture y Arquitectura Hexagonal (Ports & Adapters)**.

El objetivo central es lograr una clara separación de responsabilidades, alta mantenibilidad, capacidad de testeo unitario sin dependencias de sistema operativo o frameworks de interfaz, y desacoplamiento estricto entre el motor nativo (Rust), la plataforma de integración (Tauri 2) y la interfaz gráfica de usuario (React 19 + TypeScript + Fluent UI 9).

### Principios Fundamentales

1. **Independencia de Frameworks y UI:** La lógica de negocio y las reglas de dominio no dependen de Tauri, React, ni librerías de UI.
2. **Independencia de Detalles de Infraestructura:** El dominio y los casos de uso definen contratos abstractos (puertos) para interactuar con hardware, registro de Windows, WMI o descargas de red.
3. **Regla de Dependencias Unidireccional:** Las dependencias del código fuente siempre apuntan hacia adentro, hacia el núcleo de la aplicación y el dominio.
4. **Simplicidad Pragmática:** Se evitan capas de abstracción vacías o innecesarias hasta que un caso de uso real las justifique.

---

## 2. Dirección de Dependencias

El flujo de control y las dependencias de compilación respetan rigurosamente el siguiente esquema:

```text
┌────────────────────────────────────────────────────────┐
│                      PRESENTATION                      │
│             (Tauri Commands, DTOs, Serializers)        │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│                      APPLICATION                       │
│             (Use Cases, Ports / Interfaces)            │
└───────────────────────────┬────────────────────────────┘
                            │
                            ▼
┌────────────────────────────────────────────────────────┐
│                        DOMAIN                          │
│        (Entities, Value Objects, Domain Errors)        │
└────────────────────────────────────────────────────────┘
                            ▲
                            │ (Implementa puertos de Application
                            │  y utiliza tipos de Domain)
┌───────────────────────────┴────────────────────────────┐
│                     INFRASTRUCTURE                     │
│         (Win32, WMI, SetupAPI, Hardware, Downloads)    │
└────────────────────────────────────────────────────────┘
```

- **Presentation** conoce a **Application** (invoca casos de uso) y a **Domain** (para tipos compartidos), pero no a **Infrastructure**.
- **Application** conoce únicamente a **Domain**. Define interfaces (`ports`) para los servicios que requiere de la infraestructura externa.
- **Domain** no conoce a ninguna otra capa; es código Rust puro sin dependencias externas.
- **Infrastructure** implementa los `ports` definidos en **Application** y mapea los datos técnicos hacia y desde entidades o valores de **Domain**.
- **Punto de Composición (`lib.rs` / `main.rs`):** Ensambla las dependencias, registra los comandos en el builder de Tauri e inicializa el runtime.

---

## 3. Estructura del Backend (Rust / Tauri)

El código fuente del backend reside en `src-tauri/src/` y está organizado en cuatro capas canónicas:

```text
src-tauri/src/
├── main.rs                   # Punto de entrada ejecutable (subsystem windows)
├── lib.rs                    # Raíz de la librería y punto de composición Tauri
│
├── presentation/             # Capa de Presentación
│   ├── mod.rs
│   ├── commands/             # Handlers de comandos Tauri (IPC endpoints)
│   │   ├── mod.rs
│   │   └── greet.rs          # Comando greet (delega a Application)
│   └── dto/                  # Data Transfer Objects para serialización IPC
│       └── mod.rs
│
├── application/              # Capa de Aplicación
│   ├── mod.rs
│   ├── use_cases/            # Casos de uso de negocio
│   │   ├── mod.rs
│   │   └── greet_user.rs     # Caso de uso GreetUserUseCase
│   └── ports/                # Interfaces/Traits requeridos por los casos de uso
│       └── mod.rs
│
├── domain/                   # Capa de Dominio
│   ├── mod.rs
│   ├── entities/             # [Previsto] Dispositivos, drivers instalados, etc.
│   ├── value_objects/        # [Previsto] HardwareID, Version, Vendor, etc.
│   └── errors/               # Errores tipados de negocio
│       └── mod.rs            # Enum DomainError
│
└── infrastructure/           # Capa de Infraestructura
    ├── mod.rs                # [Estructura base y contratos técnicos]
    ├── windows/              # [Previsto] Integración Win32, Registry, WMI, SetupAPI
    ├── hardware/             # [Previsto] Detección PnP y enumeración de bus
    ├── drivers/              # [Previsto] Inspección de archivos .sys/.inf y drivers store
    ├── security/             # [Previsto] Verificación de firmas digitales (Authenticode)
    └── downloads/            # [Previsto] Descargas HTTP seguras y hash SHA-256
```

### Responsabilidades de Módulos Implementados

| Módulo | Responsabilidad |
| :--- | :--- |
| `src/main.rs` | Punto de entrada del ejecutable. Llama a `driverpilot_lib::run()` y desactiva la consola en modo release en Windows. |
| `src/lib.rs` | Composition Root: expone los módulos públicos, registra los comandos Tauri generados y corre el `tauri::Builder`. |
| `presentation::commands::greet` | Recibe la llamada IPC del frontend deserializando argumentos. No contiene lógica de negocio; delega la ejecución al caso de uso. |
| `presentation::dto` | Alberga estructuras serializables por serde para intercambio de datos tipados entre frontend y backend. |
| `application::use_cases::greet_user` | Contiene la lógica del caso de uso `GreetUserUseCase`. Es testeable unitariamente en memoria sin invocar Tauri. |
| `application::ports` | Contratos para los adaptadores de infraestructura necesarios en operaciones de E/S. |
| `domain::errors` | Modela `DomainError` implementando `std::fmt::Display` y `std::error::Error` para representar anomalías de dominio. |
| `infrastructure` | Declaración de la capa técnica y documentación de los adaptadores de Windows que se desarrollarán en las siguientes fases. |

---

## 4. Estructura del Frontend (React + TypeScript)

El código fuente del frontend reside en `src/` y separa la composición de la app, las características por dominio y los servicios de comunicación:

```text
src/
├── main.tsx                  # Punto de entrada React (StrictMode, render en DOM)
├── vite-env.d.ts             # Tipos de Vite
├── assets/                   # Recursos estáticos locales (logos, SVG, imágenes)
│   └── react.svg
│
├── app/                      # Configuración, proveedores y composición de la UI
│   ├── App.tsx               # Contenedor raíz de la aplicación
│   └── App.css               # Estilos globales de la pantalla principal
│
├── services/                 # Clientes y comunicación con el exterior
│   └── tauri/                # Capa de comunicación IPC con el backend Rust
│       ├── index.ts          # Barril de exportación
│       └── greet.ts          # Función cliente para invocar el comando 'greet'
│
├── features/                 # [Previsto] Módulos funcionales de la aplicación
│   ├── dashboard/            # Resumen de estado del sistema y salud de drivers
│   ├── hardware/             # Árbol y vista detallada de componentes detectados
│   ├── drivers/              # Lista de controladores, versiones y actualizaciones
│   └── settings/             # Preferencias de escaneo, fuentes oficiales y telemetría
│
└── shared/                   # [Previsto] Código reutilizable entre características
    ├── components/           # Componentes atómicos y moleculares Fluent UI 9
    ├── hooks/                # Custom React Hooks compartidos
    └── types/                # Interfaces y tipos de TypeScript globales
```

### Principios del Frontend

1. **Aislamiento de Tauri IPC:** Los componentes visuales de React nunca importan `@tauri-apps/api/core` directamente. Toda invocación IPC se canaliza a través de módulos en `src/services/tauri/`.
2. **Sin acceso directo a APIs de Windows:** El frontend carece de permisos para invocar APIs de sistema operativo; toda operación privilegiada se orquesta a través de comandos tipados en el backend Rust.
3. **Compatibilidad con Fluent UI 9:** Estilos y componentes diseñados para integrarse fluidamente con el lenguaje visual nativo de Windows 11.

---

## 5. Flujo de Comunicación (React ↔ Tauri IPC ↔ Rust)

El siguiente diagrama ilustra el flujo de una llamada desde que el usuario interactúa hasta que se produce la respuesta:

```text
[ React UI: App.tsx ]
       │
       │ greetUser(name)
       ▼
[ Service: src/services/tauri/greet.ts ]
       │
       │ invoke("greet", { name })
       ▼
═════════════════════════════════════════════════════ Tauri IPC Barrier
       │
       ▼
[ Presentation: presentation::commands::greet ]
       │
       │ GreetUserUseCase::new().execute(name)
       ▼
[ Application: application::use_cases::greet_user ]
       │
       │ (Regla de negocio / formateo de salida)
       ▼
[ Resultado: String / Result<T, E> ]
       │
       │ Serialización JSON a través de Tauri Handler
       ▼
[ React UI: setGreetMsg(...) ]
```

---

## 6. Seguridad y Configuración de Tauri

La configuración de seguridad se ha evaluado y endurecido en `src-tauri/tauri.conf.json`:

### Content Security Policy (CSP)

Se reemplazó la configuración insegura previa (`"csp": null`) por una política explícita y estricta:

```text
default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: asset: https://asset.localhost; font-src 'self'
```

- **`default-src 'self'`**: Bloquea por defecto cualquier conexión o recurso originado fuera de la aplicación empaquetada.
- **`script-src 'self'`**: Prohíbe terminantemente la ejecución de scripts remotos y desactiva `unsafe-eval` y scripts inline no autorizados.
- **`style-src 'self' 'unsafe-inline'`**: Justificado técnicamente por el motor de estilos Griffel de **Fluent UI 9**, el cual genera e inyecta reglas CSS dinámicamente en tiempo de ejecución.
- **`img-src 'self' data: asset: https://asset.localhost`**: Permite cargar activos gráficos locales, SVGs y el protocolo de assets seguro de Tauri.
- **`font-src 'self'`**: Restringe las fuentes tipográficas a archivos locales.

### Capabilities y Permisos

En `src-tauri/capabilities/default.json`:
- Solo se mantienen activos los permisos esenciales iniciales: `core:default` (para ciclo de vida básico e IPC) y `opener:default` (para apertura segura de enlaces en el navegador predeterminado).
- No se han concedido permisos sobre el sistema de archivos (`fs`), shell (`shell`) ni procesos nativos, manteniendo el principio de mínimo privilegio.

---

## 7. Convenciones para Agregar Nuevas Funcionalidades

Para el futuro desarrollo del caso de uso `ScanHardware` y subsiguientes, se debe seguir este procedimiento:

1. **Definir entidades y objetos de valor en `domain/`**:
   - Modelar `HardwareDevice`, `DeviceIdentifier`, `DriverInfo` como structs inmutables con validaciones de dominio.
2. **Definir el puerto en `application/ports/`**:
   - Declarar traits (ej. `pub trait HardwareScanner { fn scan(&self) -> Result<Vec<HardwareDevice>, DomainError>; }`).
3. **Implementar el caso de uso en `application/use_cases/`**:
   - Crear el caso de uso (ej. `ScanHardwareUseCase`) inyectando el trait del puerto como dependencia.
4. **Implementar el adaptador en `infrastructure/`**:
   - Implementar el trait usando APIs nativas de Windows (SetupAPI, WMI, CfgMgr32).
5. **Crear el DTO y comando en `presentation/`**:
   - Definir DTOs serializables en `presentation::dto`.
   - Exponer un comando `scan_hardware` en `presentation::commands::hardware` que mapee el DTO y llame al caso de uso.
6. **Registrar el comando en `lib.rs`**:
   - Agregar el comando al macro `tauri::generate_handler![greet, scan_hardware]`.
7. **Exponer la función en `src/services/tauri/`**:
   - Crear `src/services/tauri/hardware.ts` con tipado TypeScript estricto.
8. **Consumir desde la característica correspondiente en `src/features/hardware/`**:
   - Desarrollar la vista o hook en React consumiendo el servicio tipado.

---

## 8. Aspectos Pendientes y Próximos Pasos

1. **Diseño del caso de uso `ScanHardware`**:
   - Evaluar qué API de Windows (SetupAPI vs Windows.Devices.Enumeration vs WMI) ofrece el mejor balance de velocidad y completitud sin necesidad de privilegios elevados constantes.
2. **Gestión de Errores IPC**:
   - Establecer un formato estandarizado de error serializable (`AppErrorDto`) para devolver fallos del backend con códigos de error claros hacia React.
3. **Nonce para Estilos Fluent UI**:
   - Investigar si la versión actual de Griffel / Fluent UI 9 permite configurar nonces o extracción de estilos estáticos para prescindir a futuro de `'unsafe-inline'` en `style-src`.
