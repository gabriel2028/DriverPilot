# Especificación de Diseño Visual y Experiencia de Usuario (UI/UX) — DriverPilot

> **Documento:** Especificación Visual y de Interfaz de Usuario  
> **Producto:** DriverPilot — Windows Hardware & Driver Manager  
> **Versión de Especificación:** 1.0.0  
> **Fecha:** 28 de Noviembre de 2026  
> **Stack Técnico de Referencia:** React 19, TypeScript, Tauri 2, Fluent UI 9, Vite, Windows 11  
> **Estado:** Aprobado para Diseño — Pendiente de Implementación de Código  

---

## 1. Filosofía Visual de DriverPilot

DriverPilot nace como una respuesta rigurosa y profesional a las herramientas tradicionales de gestión de controladores para Windows (como Driver Booster u homólogos del mercado de consumo), las cuales históricamente se han caracterizado por interfaces sobrecargadas, métricas alarmistas simuladas, bloatware integrado, banners publicitarios y procesos invasivos en segundo plano.

La experiencia visual y de interacción de DriverPilot se rige por cuatro principios fundamentales:

1. **Honestidad Técnica y Transparencia Radical:**  
   La interfaz jamás mostrará métricas simuladas ni indicadores de "salud del sistema" basados en porcentajes artificiales. No se simularán temperaturas, frecuencias de reloj ni uso de CPU si el backend nativo no dispone de una lectura directa y validada desde el hardware. Un controlador desactualizado se reporta como tal, pero **nunca** se clasifica como "crítico" o "dañado" de forma engañosa para asustar al usuario.

2. **Ingeniería de Precisión (Aeronautical & Industrial Precision):**  
   Inspirada en el instrumental de aviación y en las herramientas de telemetría de precisión industrial. Cada tarjeta, tabla y etiqueta tiene un propósito funcional claro. La densidad de información es equilibrada: suficiente para que un administrador de sistemas o técnico diagnostique un componente al instante, pero con la claridad y elegancia que un usuario avanzado o particular aprecia.

3. **Sobriedad y Rendimiento Silencioso:**  
   DriverPilot adopta una paleta oscura basada en tonos grafito profundo y carbón azabache, reduciendo la fatiga visual. Las transiciones son instantáneas y discretas (evitando animaciones superfluas que consuman ciclos de GPU). La aplicación no opera como un servicio residente permanente ni genera notificaciones molestas si el usuario no lo solicita explícitamente.

4. **Soberanía del Usuario y Principio de Menor Privilegio:**  
   Ninguna acción de actualización, descarga o modificación del sistema se ejecuta de manera desatendida. Cada operación requiere la confirmación informada del usuario. La interfaz no solicita elevación de privilegios de Administrador (UAC) para operaciones de simple lectura o enumeración de dispositivos, reduciendo la fricción y garantizando la seguridad del entorno.

---

## 2. Análisis de la Imagen de Referencia

La dirección visual de DriverPilot se fundamenta en los patrones contemporáneos de dashboards técnicos para estaciones de trabajo y software de control de hardware de alta gama, desglosando sus atributos clave:

### 2.1 Principios de Composición y Distribución Espacial
- **Estructura Vertical de Dos Columnas (Sidebar + Main Canvas):**  
  Una barra de navegación fija a la izquierda organiza los dominios funcionales, mientras que el área derecha aloja el contenido activo en tarjetas modulares auto-contenidas.
- **Header Contextual Limpio:**  
  La zona superior no compite con el contenido; identifica de inmediato el contexto del equipo (nombre del host, estado del escaneo) sin saturar con información de cuentas ni elementos ajenos a la estación de trabajo.
- **Footer de Acción Fijo (Sticky Action Bar):**  
  La acción prioritaria de escaneo reside de forma estática en la base de la ventana, permitiendo que el usuario recorra el inventario de hardware sin perder el punto de partida del análisis.

### 2.2 Tratamiento de Superficies y Bordes
- **Fondos en Escala de Grafito:**  
  Se descarta el negro puro `#000000` para las tarjetas principales con el fin de evitar un contraste agresivo que produzca aberración cromática. Se adopta una jerarquía por capas: fondo base casi negro, superficies de tarjetas grafito oscuro, y elevación sutil mediante bordes de 1 píxel con transparencia baja (`rgba(255, 255, 255, 0.08)`).
- **Esquinas Redondeadas Suaves:**  
  Radios de curvatura de `8px` para controles interactivos y `12px` para tarjetas contenedoras, en perfecta sintonía con las directrices de diseño de Windows 11 (Mica / Fluent Design System).

### 2.3 Tratamiento del Color y Acentos
- **Cian / Turquesa Técnico (`#00D2C4`):**  
  Utilizado con extrema disciplina para acciones primarias, puntos de foco, botones principales y estados de escaneo activo. Transmite modernidad, frialdad técnica y precisión.
- **Verde Esmeralda Positivo (`#10B981`):**  
  Reservado exclusivamente para confirmar firmas digitales válidas (WHQL), controladores actualizados y hardware operando correctamente.
- **Ausencia de Ruido Decorativo:**  
  No se utilizan gradientes multicolor "gaming" ni destellos de neón desprovistos de significado semántico.

---

## 3. Identidad Visual

### 3.1 Nombre y Posicionamiento
- **Nombre Oficial:** DriverPilot
- **Tagline Operativo:** *Precision Hardware & Driver Intelligence for Windows*
- **Arquetipo:** Herramienta de instrumentación técnica, confiable, transparente y de código abierto.

### 3.2 Isotipo y Lenguaje Iconográfico
- **Concepto del Isotipo:**  
  Un compás/timón vectorizado que fusiona un cuadrante de navegación técnica con las pistas de un circuito integrado, delineado con trazos de 1.5px en tono cian sobre base grafito.
- **Iconografía del Sistema:**  
  Se adopta exclusivamente la biblioteca oficial `@fluentui/react-icons` en sus variantes regulares de 20px y 24px (`Regular` para estado inactivo, `Filled` para selecciones activas o énfasis puntual).

---

## 4. Paleta Cromática (HEX)

La paleta cromática ha sido calculada para cumplir estrictamente con los criterios de contraste WCAG 2.1 nivel AA y AAA para texto y elementos interactivos sobre fondos oscuros.

| Rol del Token | Código HEX | Variable CSS Sugerida | Uso Semántico y Regla de Aplicación |
| :--- | :--- | :--- | :--- |
| **App Background Base** | `#0B0D10` | `--dp-bg-base` | Fondo general de la ventana y el canvas principal. |
| **App Background Secondary** | `#12151A` | `--dp-bg-secondary` | Fondo de Sidebar lateral y Topbar superior. |
| **Card Surface Default** | `#181C23` | `--dp-surface-card` | Superficie de tarjetas de hardware y módulos de contenido. |
| **Card Surface Hover** | `#1F242D` | `--dp-surface-card-hover` | Estado hover de tarjetas clickeables y elementos interactivos. |
| **Card Surface Active / Pressed**| `#252B36` | `--dp-surface-card-pressed` | Estado presionado o seleccionado en listas y tarjetas. |
| **Surface Sunken / Inputs** | `#0E1116` | `--dp-surface-sunken` | Fondos de inputs de texto, search boxes y bloques de código. |
| **Surface Floating / Popovers** | `#1E232C` | `--dp-surface-popover` | Menús contextuales, flyouts, tooltips y modales. |
| **Border Subtle / Dividers** | `#262C36` | `--dp-border-subtle` | Separadores horizontales/verticales sutiles (`1px solid`). |
| **Border Default (Cards/Inputs)**| `#2F3642` | `--dp-border-default` | Borde delimitador estándar de tarjetas e inputs. |
| **Border Strong / Hover** | `#414B5C` | `--dp-border-hover` | Borde en estado hover o cuando el contenedor requiere énfasis. |
| **Border Focus (Interactive)** | `#00D2C4` | `--dp-border-focus` | Anillo de foco accesible para navegación por teclado (2px). |
| **Text Primary** | `#F3F4F6` | `--dp-text-primary` | Títulos, nombres de componentes y datos numéricos primarios. |
| **Text Secondary** | `#9CA3AF` | `--dp-text-secondary` | Descripciones, etiquetas de campos, subtextos y leyendas. |
| **Text Tertiary / Muted** | `#6B7280` | `--dp-text-muted` | Metadatos secundarios, timestamps antiguos y textos de ayuda. |
| **Text Disabled** | `#4B5563` | `--dp-text-disabled` | Elementos de formulario o botones en estado deshabilitado. |
| **Accent Primary (Cyan)** | `#00D2C4` | `--dp-accent-primary` | Botón "Analizar mi PC", tabs activos y elementos de llamada. |
| **Accent Primary Hover** | `#1BE7D8` | `--dp-accent-primary-hover`| Hover del botón principal y enlaces interactivos. |
| **Accent Primary Active** | `#00B3A6` | `--dp-accent-primary-active`| Estado presionado del botón principal. |
| **Accent Primary Subtle (Tint)** | `rgba(0,210,196,0.12)`| `--dp-accent-subtle` | Fondos de badges activos, chips de filtro y barras de progreso. |
| **Accent Secondary (Cobalt)** | `#2563EB` | `--dp-accent-secondary` | Elementos informativos especiales, enlaces a documentación. |
| **Success (Positivo / WHQL)** | `#10B981` | `--dp-status-success` | Controladores actualizados, firma WHQL verificada, bus OK. |
| **Success Subtle (Tint)** | `rgba(16,185,129,0.12)`| `--dp-status-success-subtle`| Fondo de badges de estado correcto. |
| **Warning (Desactualizado)** | `#F59E0B` | `--dp-status-warning` | Controlador desactualizado, driver genérico de Microsoft. |
| **Warning Subtle (Tint)** | `rgba(245,158,11,0.12)`| `--dp-status-warning-subtle`| Fondo de badges de advertencia. |
| **Error (Problema de Hardware)**| `#EF4444` | `--dp-status-error` | Código de error 43/10 de Windows, falta de driver, falla. |
| **Error Subtle (Tint)** | `rgba(239,68,68,0.12)`| `--dp-status-error-subtle`| Fondo de badges de error crítico. |
| **Info / Pending (Sin verificar)**| `#38BDF8` | `--dp-status-info` | Dispositivos pendientes de escaneo, hardware desconocido. |
| **Info Subtle (Tint)** | `rgba(56,189,248,0.12)`| `--dp-status-info-subtle` | Fondo de badges de estado pendiente. |

---

## 5. Design Tokens y Mapeo en Fluent UI 9

Para garantizar compatibilidad nativa con `@fluentui/react-components`, los tokens de DriverPilot se integran sobre el motor de temas de Fluent UI mediante `createDarkTheme()` o la inyección controlada en `FluentProvider`:

```typescript
// Mapeo conceptual de tokens para FluentProvider en DriverPilot
import { createDarkTheme, BrandVariants, Theme } from "@fluentui/react-components";

export const driverPilotBrand: BrandVariants = {
  10: "#011D1B",
  20: "#022F2C",
  30: "#04423E",
  40: "#055651",
  50: "#076B65",
  60: "#09817A",
  70: "#0C9890",
  80: "#0FB0A6",
  90: "#00D2C4", // Primary Accent
  100: "#1BE7D8", // Hover Accent
  110: "#3CF0E3",
  120: "#60F4EA",
  130: "#86F8F0",
  140: "#AEFBF6",
  150: "#D6FDFB",
  160: "#EBFEFD",
};

export const driverPilotDarkTheme: Theme = {
  ...createDarkTheme(driverPilotBrand),
  colorNeutralBackground1: "#0B0D10", // App Background Base
  colorNeutralBackground2: "#12151A", // Sidebar & Topbar
  colorNeutralBackground3: "#181C23", // Card Surfaces
  colorNeutralBackground4: "#1F242D", // Card Hover
  colorNeutralStroke1: "#2F3642",      // Borders
  colorNeutralStroke2: "#262C36",      // Subtle Dividers
  colorNeutralForeground1: "#F3F4F6",  // Text Primary
  colorNeutralForeground2: "#9CA3AF",  // Text Secondary
  colorNeutralForeground3: "#6B7280",  // Text Muted
};
```

---

## 6. Tipografía

El sistema tipográfico respeta la fuente de interfaz de Windows 11 para integrarse de forma indistinguible con el shell del sistema operativo, incorporando una fuente monoespaciada para datos de ingeniería.

### 6.1 Familias Tipográficas
- **Familia Primaria (UI):**  
  `"Segoe UI Variable Text"`, `"Segoe UI"`, `-apple-system`, `BlinkMacSystemFont`, `Roboto`, `Helvetica`, `sans-serif`
- **Familia Técnica (Metadatos, Hardware IDs, Versiones, Hashes):**  
  `"Cascadia Code"`, `"Consolas"`, `"SFMono-Regular"`, `Menlo`, `Monaco`, `monospace`

### 6.2 Escala Tipográfica y Jerarquía

| Nivel Jerárquico | Tamaño (px / rem) | Line Height | Peso (Weight) | Familia | Caso de Uso |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Display 1** | 24px / 1.5rem | 32px | 600 (Semi-bold) | Segoe UI Variable | Título principal de vistas ("Inicio", "Mi PC"). |
| **Title 1** | 18px / 1.125rem | 24px | 600 (Semi-bold) | Segoe UI Variable | Títulos de tarjetas de hardware y modales. |
| **Title 2** | 15px / 0.9375rem | 20px | 600 (Semi-bold) | Segoe UI Variable | Nombres de componentes en listas y subsecciones. |
| **Body 1 (Regular)**| 14px / 0.875rem | 20px | 400 (Regular) | Segoe UI Variable | Textos de descripción, valores de campos, celdas de tablas. |
| **Body 1 (Strong)** | 14px / 0.875rem | 20px | 600 (Semi-bold) | Segoe UI Variable | Nombres destacados, estados de controlador en tablas. |
| **Caption 1** | 12px / 0.75rem | 16px | 500 (Medium) | Segoe UI Variable | Badges, chips, etiquetas de columnas de tablas, tooltips. |
| **Caption 2 (Muted)**| 11px / 0.6875rem | 14px | 400 (Regular) | Segoe UI Variable | Timestamps, notas técnicas al pie, leyendas de licencia. |
| **Code / Technical** | 12px / 0.75rem | 16px | 400 (Regular) | Cascadia Code | Hardware IDs (`PCI\VEN_...`), Device Instance Path, SHA-256. |

---

## 7. Espaciados, Radios y Elevaciones

### 7.1 Escala de Espaciado (Sistema Base 4px / 8px)
- `space-2`: `2px` (micro-ajustes de bordes y separaciones internas de badges).
- `space-4`: `4px` (espacio entre icono y texto dentro de un badge o botón compacto).
- `space-8`: `8px` (separación entre etiquetas y valores; padding de botones compactos).
- `space-12`: `12px` (gap interno entre filas secundarias de tarjetas; padding de celdas de tabla).
- `space-16`: `16px` (padding interno estándar de tarjetas de hardware; espaciado entre inputs).
- `space-20`: `20px` (padding de contenedores medianos y gap de grids estándar).
- `space-24`: `24px` (padding principal del canvas de contenido).
- `space-32`: `32px` (separación entre bloques maestros de la interfaz).

### 7.2 Radios de Borde (Border Radius)
- `radius-none`: `0px` (bordes de división de tablas sin esquinas).
- `radius-xs`: `3px` (chips de código inline y barras de progreso internas).
- `radius-sm`: `6px` (badges de estado, checkboxes, tooltips).
- `radius-md`: `8px` (botones, inputs de texto, selectores dropdown, filas interactivas).
- `radius-lg`: `12px` (tarjetas modulares de hardware, contenedores de dashboard).
- `radius-xl`: `16px` (ventanas modales de confirmación, flyouts principales).
- `radius-pill`: `9999px` (indicadores circulares de escaneo y badges píldora).

### 7.3 Elevaciones y Sombras
En interfaces oscuras de ingeniería, las sombras difusas estándar resultan invisibles o generan manchas borrosas. La profundidad en DriverPilot se resuelve mediante **elevación por luminancia de superficie** combinada con sutiles penumbras ambientales:

- **Elevación Nivel 0 (Canvas):** `#0B0D10` (Sin sombra).
- **Elevación Nivel 1 (Tarjetas estándar):**  
  Fondo `#181C23`, Borde `1px solid #2F3642`, Sombra `0 2px 4px rgba(0, 0, 0, 0.3)`.
- **Elevación Nivel 2 (Hover sobre tarjeta / Dropdown abierto):**  
  Fondo `#1F242D`, Borde `1px solid #414B5C`, Sombra `0 4px 12px rgba(0, 0, 0, 0.45)`.
- **Elevación Nivel 3 (Modales y Drawers laterales):**  
  Fondo `#1E232C`, Borde `1px solid #414B5C`, Sombra `0 8px 32px rgba(0, 0, 0, 0.6)`.

---

## 8. Arquitectura del Sistema de Componentes

La interfaz se estructura siguiendo una clara división entre componentes transversales (`shared/components/`) y componentes orientados a características (`features/<feature>/components/`), integrando exclusivamente la biblioteca oficial `@fluentui/react-components`:

```
src/
├── shared/
│   └── components/
│       ├── layout/
│       │   ├── AppShell.tsx               # Contenedor raíz con layout de cuadrícula
│       │   ├── Sidebar.tsx                # Barra de navegación lateral fija
│       │   ├── HeaderBar.tsx              # Encabezado superior contextual
│       │   └── FixedActionBar.tsx         # Barra inferior fija para el botón de acción
│       ├── data-display/
│       │   ├── StatusBadge.tsx            # Badge con icono, variante semántica y tooltip
│       │   ├── TechnicalCode.tsx          # Bloque de copia rápida para Hardware IDs
│       │   └── MetricStat.tsx             # Indicador numérico de KPIs (Correctos/Warning/Error)
│       ├── feedback/
│       │   ├── EmptyState.tsx             # Vista de estado vacío o sin resultados
│       │   ├── ErrorBanner.tsx            # Notificación de error con código Win32
│       │   └── ScanProgressBar.tsx        # Barra de progreso con fase real del escaneo
│       └── overlays/
│           ├── ConfirmDialog.tsx          # Modal de confirmación para acciones críticas
│           └── DetailDrawer.tsx           # Panel lateral deslizable (InlineDrawer)
└── features/
    ├── dashboard/
    │   └── components/
    │       ├── HardwareSummaryCard.tsx    # Tarjeta de resumen de componente (CPU, GPU, RAM)
    │       ├── DriverHealthCounters.tsx   # Fila de contadores de salud de controladores
    │       └── QuickScanBanner.tsx        # Zona destacada informativa de escaneo
    ├── hardware/
    │   └── components/
    │       ├── HardwareCategoryNav.tsx    # Filtro lateral o superior de categorías de hardware
    │       ├── HardwareDeviceList.tsx     # Lista filtrable de componentes
    │       └── HardwareDetailDrawer.tsx   # Panel de inspección profunda de Hardware IDs
    ├── drivers/
    │   └── components/
    │       ├── DriversTable.tsx           # Tabla completa con Fluent UI Table / DataGrid
    │       ├── DriverFilterBar.tsx        # Buscador y filtros de estado de controladores
    │       └── DriverUpdateReviewModal.tsx# Diálogo de revisión de actualización
    ├── downloads/
    │   └── components/
    │       ├── DownloadsTable.tsx         # Historial y gestión de paquetes locales
    │       └── PackageIntegrityBadge.tsx  # Verificador de hash SHA-256
    └── settings/
        └── components/
            ├── SettingsSection.tsx        # Bloque de configuración con switch/radio
            └── PrivacyToggleCard.tsx      # Control de permisos y telemetría
```

---

## 9. Arquitectura de Navegación

### 9.1 Diagrama de Disposición de la Ventana (Viewport Layout)

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ WINDOW TITLEBAR (Tauri Native Controls: Minimize, Maximize, Close)                      │
├───────────────────┬────────────────────────────────────────────────────────────────────┤
│ SIDEBAR (240px)   │ TOPBAR CONTEXTUAL (60px)                                           │
│                   │ [Host: WORKSTATION-PC]    [Último escaneo: 28/11 05:30]   [Ajustes] │
│ [DP LOGO]         ├────────────────────────────────────────────────────────────────────┤
│ DriverPilot v0.1  │ MAIN CONTENT VIEWPORT (Scrollable)                                 │
│                   │                                                                    │
│  [🏠 Inicio]      │                                                                    │
│  [💻 Mi PC]       │   [ Contenido dinámico según la sección activa:                    │
│  [🎛️ Controladores]│     - Dashboard de inicio con tarjetas de hardware                 │
│  [📦 Descargas]   │     - Inventario Mi PC con Hardware IDs                            │
│  [⚙️ Configuración]│     - Tabla de controladores instalados y firmas                   │
│                   │     - Gestión de descargas y paquetes                              │
│                   │     - Preferencias de la aplicación ]                              │
│                   │                                                                    │
│                   │                                                                    │
│ ───────────────── │                                                                    │
│ Status:           │                                                                    │
│ Modo Usuario (OK) │                                                                    │
├───────────────────┴────────────────────────────────────────────────────────────────────┤
│ FIXED ACTION BAR (72px)                                                                │
│ [Info de fase de escaneo / Estado]        [ BOTÓN: ANALIZAR MI PC ]                    │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 9.2 Secciones de la Sidebar

| Sección | Icono Fluent UI 9 | Ruta / Vista | Responsabilidad Principal |
| :--- | :--- | :--- | :--- |
| **Inicio** | `Home24Regular` / `Home24Filled` | `dashboard` | Visión general del equipo, tarjetas clave y resumen de controladores. |
| **Mi PC** | `Desktop24Regular` / `Desktop24Filled` | `hardware` | Inventario completo de hardware detectado, buses y Hardware IDs. |
| **Controladores** | `HardDrive24Regular` / `HardDrive24Filled` | `drivers` | Auditoría de drivers instalados, versiones, fechas, firmas WHQL y estado. |
| **Descargas** | `ArrowDownload24Regular` / `ArrowDownload24Filled` | `downloads` | Historial de paquetes descargados, verificación de integridad SHA-256. |
| **Configuración** | `Settings24Regular` / `Settings24Filled` | `settings` | Preferencias de enumeración de hardware, seguridad y privacidad. |

- **Comportamiento Responsivo:** En resoluciones reducidas (< 1000px de ancho), la sidebar se contrae a modo compacto (ancho 64px), ocultando los textos y manteniendo los iconos con tooltips accesibles.

---

## 10. Diseño del Dashboard Principal

El Dashboard condensa la información fundamental del sistema sin caer en decoraciones superfluas.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ TOPBAR: DESKTOP-LAB-01   •   Último análisis: Hoy a las 05:12 (hace 35 min)  •  ⚙ Ajustes │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ RESUMEN DE CONTROLADORES                                                                 │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌─────────────┐ │
│  │ 48 Correctos  │ │ 2 Desactualiz.│ │ 0 Sin Driver  │ │ 0 Con Error   │ │ 1 Pendiente │ │
│  │  [✓ WHQL OK]  │ │  [Avisos Disp]│ │  [Code 28]    │ │  [Code 10/43] │ │  [En espera]│ │
│  └───────────────┘ └───────────────┘ └───────────────┘ └───────────────┘ └─────────────┘ │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ RESUMEN DE HARDWARE DETECTADO                                                            │
│  ┌───────────────────────────────┐  ┌───────────────────────────────┐                    │
│  │ 🖥️ PROCESADOR                 │  │ 🖲️ PLACA BASE                 │                    │
│  │ AMD Ryzen 7 7800X3D           │  │ ASUS ROG STRIX B650E-F GAMING │                    │
│  │ 8 Cores / 16 Threads • AM5    │  │ BIOS: Ver. 2413 (15/03/2026)  │                    │
│  └───────────────────────────────┘  └───────────────────────────────┘                    │
│  ┌───────────────────────────────┐  ┌───────────────────────────────┐                    │
│  │ 🎮 TARJETA GRÁFICA (GPU)      │  │ 🧠 MEMORIA RAM                │                    │
│  │ NVIDIA GeForce RTX 4080 SUPER │  │ 32 GB (2x 16 GB DDR5-6000)    │                    │
│  │ Driver: 560.81 (12/08/2026)   │  │ Canales: Dual-Channel         │                    │
│  └───────────────────────────────┘  └───────────────────────────────┘                    │
│  ┌───────────────────────────────┐  ┌───────────────────────────────┐                    │
│  │ 💾 ALMACENAMIENTO             │  │ 🌐 ADAPTADORES DE RED         │                    │
│  │ Samsung SSD 990 PRO 2TB (NVMe)│  │ Intel I225-V 2.5GbE Ethernet  │                    │
│  │ Kingston KC3000 1TB (NVMe)    │  │ Intel Wi-Fi 6E AX210 160MHz   │                    │
│  └───────────────────────────────┘  └───────────────────────────────┘                    │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### 10.1 Elementos del Encabezado
- **Nombre de la Estación de Trabajo:** Extraído directamente del hostname de Windows (vía API Win32/Tauri). No se muestran correos ni datos de cuentas de Microsoft.
- **Estado del Análisis:** Indicador textual claro ("Equipo analizado", "Listo para analizar", "Análisis incompleto").
- **Timestamp de Último Análisis:** Formato relativo ("Hace 2 horas") y tooltip con fecha y hora absoluta en formato ISO local (`28/11/2026 05:12:04`).
- **Acceso Directo:** Botón de icono para abrir la sección de configuración.

### 10.2 Fila de Indicadores de Salud de Controladores (KPI Counters)
Se compone de 5 tarjetas discretas:
1. **Correctos:** Indicador verde (`#10B981`). Muestra el conteo de controladores con firma digital válida y funcionando sin conflictos de dispositivo.
2. **Desactualizados:** Indicador ámbar (`#F59E0B`). Muestra el conteo de componentes para los cuales se ha identificado una versión posterior verificada en fuentes oficiales.
3. **Sin Controlador:** Indicador rojo suave (`#EF4444`). Dispositivos identificados en el Administrador de Dispositivos con código de estado 28 (falta de driver).
4. **Con Problemas:** Indicador rojo (`#DC2626`). Dispositivos con códigos de falla reportados por el Administrador de Configuración de Windows (ej. Código 43, Código 10).
5. **Pendiente de Verificar:** Indicador cian suave (`#38BDF8`). Dispositivos en espera de comprobación de base de datos o dispositivos desconocidos no catalogados.

> [!NOTE]
> **Regla de Honestidad Técnica:** Un controlador instalado hace 3 años que opera de forma estable y no presenta fallas **no se reporta como defectuoso ni peligroso**. Se muestra su antigüedad con total neutralidad informativa.

### 10.3 Tarjetas de Resumen de Hardware
Cada tarjeta modular del Dashboard presenta exclusivamente información técnica comprobable obtenida por la capa de infraestructura nativa:
- **Procesador (CPU):** Modelo exacto, arquitectura detectada, recuento de núcleos físicos y lógicos expuestos por el sistema operativo, socket reportado.
- **Placa Base (Motherboard):** Fabricante OEM, modelo comercial exacto, versión del firmware/BIOS instalada y fecha de release de la BIOS.
- **Tarjeta Gráfica (GPU):** Modelo de adaptador de pantalla, versión exacta del controlador gráfico instalado, fecha del driver y proveedor del paquete.
- **Memoria RAM:** Capacidad total utilizable reportada por el kernel, disposición de ranuras ocupadas (ej. 2 de 4 ranuras) y tipo de memoria.
- **Almacenamiento:** Unidades físicas de disco detectadas, interfaz de bus (NVMe PCIe, SATA), modelo de controlador y capacidad particionada.
- **Red:** Adaptadores físicos detectados (controlador Ethernet cableado y controlador inalámbrico Wi-Fi), nombre comercial del chip y estado de enlace.

---

## 11. Botón Principal: "Analizar mi PC" (Comportamiento y UX)

El botón "Analizar mi PC" es el control neurálgico de la interfaz. Debe permanecer fijado en una barra inferior estática de 72px de altura para garantizar su disponibilidad inmediata en todo momento.

```mermaid
stateDiagram-v2
    [*] --> Idle: Inicio de la aplicación (Sin análisis automático)
    
    Idle --> Scanning: Usuario presiona "Analizar mi PC"
    Scanning --> Cancelling: Usuario presiona "Cancelar"
    Cancelling --> Idle: Operación detenida (Estado restaurado)
    
    Scanning --> Completed: Escaneo exitoso de todos los buses
    Scanning --> Partial: Falla un bus específico (ej. WMI restringido)
    Scanning --> Error: Falla crítica de SetupAPI o Win32
    
    Completed --> Idle: Usuario solicita nuevo análisis
    Partial --> Idle: Usuario reintenta o continúa
    Error --> Idle: Usuario reintenta tras revisar causa
```

### 11.1 Especificación de la Barra de Acción Inferior

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ [Info Icon] Listo para auditar hardware y controladores     [ 🔍 Analizar mi PC ]      │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Ubicación:** Sticky footer anclado al borde inferior del contenedor de ventana.
- **Dimensiones:** Altura de `72px`, padding horizontal de `24px`.
- **Fondo:** `#12151A` con borde superior de `1px solid #262C36`.
- **Distribución:** Flexbox con alineación espacial `space-between` (izquierda: información contextual y fase de escaneo; derecha: botones de acción).

### 11.2 Máquina de Estados del Botón de Escaneo

| Estado | Aspecto Visual del Botón | Texto del Botón | Indicador Acompañante | Acciones Secundarias |
| :--- | :--- | :--- | :--- | :--- |
| **1. IDLE (Inicial)** | Fondo Cian (`#00D2C4`), texto negro (`#0B0D10`), semi-bold. Icono `Search20Filled`. | "Analizar mi PC" | "Listo para escanear componentes de hardware." | Ninguna. |
| **2. SCANNING (En Curso)** | Fondo `#181C23`, borde cian con animación de pulso sutil. Spinner cian de 16px. | "Analizando..." (Disabled para clics dobles). | Texto dinámico con fase real: *"Paso 3/6: Enumerando adaptadores de red vía SetupAPI..."* | Botón "Cancelar" visible (`SubtleButton` con icono `Dismiss16Regular`). |
| **3. CANCELLING** | Estado de transición disabled. Spinner ámbar. | "Cancelando..." | *"Deteniendo hilos de enumeración..."* | Opciones deshabilitadas. |
| **4. COMPLETED** | Retorna a estilo IDLE. Toast de confirmación sutil. Icono `ArrowSync20Filled`. | "Volver a analizar" | Badge verde: *"Análisis completado en 1.2s • 54 dispositivos auditados."* | Enlace: "Ver reporte". |
| **5. PARTIAL** | Botón IDLE secundario. Borde ámbar suave. | "Reanalizar pendientes" | Badge ámbar: *"Análisis parcial: bus PCI auditado; WMI requirió reintento."* | Botón "Ver advertencias". |
| **6. ERROR** | Botón rojo suave (`#EF4444`) o neutral con borde rojo. Icono `Warning20Filled`. | "Reintentar análisis" | Badge rojo: *"Error de enumeración (Win32 Code 0x80070005). Acceso denegado."* | Botón "Copiar diagnóstico". |

### 11.3 Reglas de Negocio de UX para el Análisis
1. **Prohibido el análisis automático al abrir la aplicación:** El usuario debe conservar el control absoluto del momento en que se consume CPU e I/O de disco.
2. **Prohibidos los porcentajes de progreso falsos:** No se mostrarán barras progresivas que avancen artificialmente de 0% a 99% esperando que termine el hilo. Si no existe un cálculo exacto de elementos totales, se utiliza una barra de progreso indeterminada discreta acompañada del nombre del bus que se está analizando en ese instante.
3. **Aislamiento de hilos:** El escaneo nativo se ejecuta en un hilo de trabajo asíncrono en Rust para mantener la interfaz a 60 FPS sin congelamientos.
4. **Cero procesos residentes:** Al finalizar el escaneo, la aplicación no deja procesos en segundo plano monitorizando hardware.

---

## 12. Pantalla "Mi PC" (Inventario Completo de Hardware)

La vista "Mi PC" provee una auditoría técnica exhaustiva de todo el hardware físico, virtual y de software presente en la máquina.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ INVENTARIO DE HARDWARE                                                                   │
│ ┌───────────────────────────────────────┐ ┌──────────────────────┐ ┌───────────────────┐ │
│ │ 🔍 Buscar por nombre, vendor o ID... │ │ Categoría: [Todas ▾] │ │ Tipo: [Físico ▾]  │ │
│ └───────────────────────────────────────┘ └──────────────────────┘ └───────────────────┘ │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ DISPOSITIVOS DETECTADOS (62)                                                             │
│                                                                                          │
│ ▼ ADAPTADORES DE PANTALLA (1)                                                            │
│   ┌────────────────────────────────────────────────────────────────────────────────────┐ │
│   │ [🎮] NVIDIA GeForce RTX 4080 SUPER                               [FÍSICO] [✓ ACTIVO]│ │
│   │ Fabricante: NVIDIA • Bus: PCI Slot 1 (Bus 1, Dev 0, Func 0)                        │ │
│   │ Hardware ID: PCI\VEN_10DE&DEV_2703&SUBSYS_16C810DE&REV_A1                          │ │
│   │ Driver: nvldumdx.dll Ver. 32.0.15.6081 (12/08/2026) • WHQL: Sí                    │ │
│   └────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                          │
│ ▼ DISPOSITIVOS DESCONOCIDOS / SIN CONTROLADOR (1)                                        │
│   ┌────────────────────────────────────────────────────────────────────────────────────┐ │
│   │ [⚠️] Dispositivo desconocido en Bus PCI                          [FÍSICO] [! CODE 28]│ │
│   │ Fabricante: Desconocido • Ubicación: PCI bus 0, device 31, function 5             │ │
│   │ Hardware ID: PCI\VEN_8086&DEV_7A24&SUBSYS_88821043&REV_11                          │ │
│   │ Estado: No hay ningún controlador instalado para este dispositivo.                 │ │
│   └────────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                          │
│ ▼ DISPOSITIVOS VIRTUALES Y DE SOFTWARE (2)                                               │
│   ┌────────────────────────────────────────────────────────────────────────────────────┐ │
│   │ [☁️] Microsoft Virtual Network Adapter                         [VIRTUAL] [✓ ACTIVO]│ │
│   │ Fabricante: Microsoft • Proveedor de software: Hyper-V Subsystem                    │ │
│   └────────────────────────────────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

### 12.1 Filtros y Búsqueda
- **Caja de Búsqueda Reactiva:** Filtrado instantáneo por nombre de dispositivo, fabricante o cadena de Hardware ID (`PCI\VEN_...`, `USB\VID_...`).
- **Filtro de Categorías:**
  - Todas las categorías
  - Procesador
  - Placa Base y Chipset
  - Adaptadores de Pantalla (GPU)
  - Memoria RAM
  - Unidades de Almacenamiento y Controladoras
  - Adaptadores de Red (Ethernet, Wi-Fi, Bluetooth)
  - Controladoras de Sonido y Audio
  - Controladoras de Bus Serie Universal (USB)
  - Dispositivos de Interfaz de Usuario (HID)
  - Dispositivos del Sistema y Puentes de Bus
- **Filtro de Tipo de Dispositivo:**
  - **Físico:** Hardware soldado o conectado a buses reales (PCIe, USB, I2C, SATA).
  - **Virtual:** Dispositivos creados por hipervisores, adaptadores VPN, emuladores de audio.
  - **Software:** Dispositivos raíz enumerados por el sistema operativo (`ROOT\...`).
  - **Desconocido:** Dispositivos sin INF asociado o con ID no resuelto en el registro.

### 12.2 Manejo de Dispositivos Desconocidos
> [!IMPORTANT]
> **Regla de Persistencia:** Los dispositivos desconocidos o con fallas **nunca se ocultan**. Si un componente no tiene un nombre amigable reconocido por Windows, se muestra su identificación técnica directa (`PCI\VEN_xxxx&DEV_xxxx`), permitiendo que el usuario copie el Hardware ID para identificar el componente físico faltante.

### 12.3 Panel Lateral de Detalles Técnicos (Hardware Detail Drawer)
Al hacer clic en cualquier dispositivo, se abre un panel lateral deslizable (`InlineDrawer` de 400px de ancho) con la información extendida:
- **Nombre Amigable del Dispositivo:** (ej. *Intel(R) Ethernet Controller I225-V*).
- **Device Instance Path:** Ruta de instancia única en el registro de Windows.
- **Lista de Hardware IDs:** Todos los identificadores jerárquicos ordenados de mayor a menor especificidad.
- **Compatible IDs:** Lista de identificadores de compatibilidad genéricos.
- **Ruta del Archivo INF:** Archivo `.inf` de instalación utilizado.
- **Clase de Dispositivo (GUID):** GUID oficial de la clase de Windows.
- **Diferenciación Visual de Datos:**  
  - Icono de insignia azul para datos directamente extraídos de la API de Windows (*"Dato verificado por el sistema"*).  
  - Icono de advertencia neutral para datos inferidos o mapeados heurísticamente (*"Dato inferido mediante base de datos de vendedores PCI-SIG"*).

---

## 13. Pantalla "Controladores" (Auditoría y Gestión)

La pantalla de Controladores presenta la auditoría integral de los paquetes de software asociados al hardware del sistema.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ AUDITORÍA DE CONTROLADORES                                                      [ ⛭ Columnas ] [ ⤓ Exportar ]  │
├────────────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ DISPOSITIVO             │ FABRICANTE │ VERSIÓN INSTALADA │ FECHA       │ FIRMA DIGITAL   │ ESTADO              │   │
├─────────────────────────┼────────────┼───────────────────┼─────────────┼─────────────────┼─────────────────────┼───┤
│ NVIDIA RTX 4080 SUPER   │ NVIDIA     │ 32.0.15.6081      │ 12/08/2026  │ [✓ WHQL Valid]  │ [✓ Actualizado]     │ ⋯ │
│ Realtek PCIe GbE Family │ Realtek    │ 10.68.815.2023    │ 15/08/2023  │ [✓ WHQL Valid]  │ [▲ Actualiz. Disp.] │ ⋯ │
│ Intel Wi-Fi 6E AX210    │ Intel      │ 23.60.0.4         │ 10/06/2026  │ [✓ WHQL Valid]  │ [✓ Actualizado]     │ ⋯ │
│ ASUS ROG SupremeFX Audio│ Realtek    │ 6.0.9506.1        │ 02/05/2023  │ [✓ Microsoft]   │ [✓ Actualizado]     │ ⋯ │
│ Controlador no asignado │ Desconoc.  │ Sin controlador   │ N/A         │ [✕ No Firmado]  │ [✕ Falta Driver]    │ ⋯ │
└────────────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 13.1 Columnas de la Tabla Profesional
1. **Dispositivo:** Icono de clase de hardware + Nombre descriptivo oficial.
2. **Fabricante del Hardware:** Nombre del fabricante del silicio (ej. Intel Corporation, Realtek, NVIDIA).
3. **Versión Instalada:** Cadena numérica oficial de versión del controlador.
4. **Fecha del Controlador:** Fecha de compilación registrada en el archivo INF.
5. **Proveedor:** Proveedor del paquete (ej. Microsoft vs Fabricante OEM).
6. **Firma Digital (Authenticode):**
   - `WHQL Verified`: Certificado por Microsoft Windows Hardware Compatibility Publisher.
   - `Vendor Signed`: Certificado por el fabricante mediante firma digital válida sin WHQL.
   - `Unsigned / Self-Signed`: Controlador sin firma de confianza o de prueba (badge de advertencia).
7. **Estado:**
   - `Actualizado`: No se han reportado paquetes más recientes verificados.
   - `Actualización Disponible`: Se detectó un paquete nuevo en el catálogo oficial del fabricante.
   - `Falta Controlador`: El dispositivo carece de driver funcional (Código 28).
   - `Error en Dispositivo`: El dispositivo está en estado de fallo de hardware (Códigos 10, 43).

### 13.2 Proceso de Actualización: Filosofía de Control del Usuario
- **Sin Actualizaciones Silenciosas:** DriverPilot jamás instalará un controlador de forma automática ni en segundo plano.
- **Diálogo de Revisión Informada:** Al hacer clic en "Revisar actualización", se abre una ventana modal que detalla:
  - Versión actual vs Versión propuesta.
  - Fecha actual vs Fecha de la nueva versión.
  - Proveedor y enlace a las notas de lanzamiento oficiales (*Release Notes* del fabricante).
  - Hash SHA-256 del instalador oficial.
  - Casilla de verificación recomendada: *"Crear punto de restauración del sistema de Windows antes de continuar"*.

---

## 14. Pantalla "Descargas" (Historial y Administración de Paquetes)

> [!NOTE]
> La infraestructura de red y descarga HTTP se implementará en etapas posteriores. Esta especificación define exclusivamente la arquitectura visual y el flujo de interfaz para dicha funcionalidad.

```
┌────────────────────────────────────────────────────────────────────────────────────────────────────────┐
│ ADMINISTRADOR DE PAQUETES Y DESCARGAS                                                                  │
│ Directorio de descargas: C:\ProgramData\DriverPilot\Packages\                    [ 📁 Abrir carpeta ]   │
├────────────────────────────────────────────────────────────────────────────────────────────────────────┤
│ PAQUETE DESCARGADO              │ VERSIÓN      │ TAMAÑO   │ INTEGRIDAD SHA-256       │ ACCIONES        │
├─────────────────────────────────┼──────────────┼──────────┼──────────────────────────┼─────────────────┤
│ Realtek_LAN_Win11_10.70.exe     │ 10.70.112    │ 14.2 MB  │ [✓ SHA-256 Verificado]   │ [Ver] [Eliminar]│
│ Intel_WiFi_23.70.2_Driver64.exe │ 23.70.2      │ 48.6 MB  │ [✓ SHA-256 Verificado]   │ [Ver] [Eliminar]│
└────────────────────────────────────────────────────────────────────────────────────────────────────────┘
```

### 14.1 Elementos de la Vista
- **Cabecera de Almacenamiento:** Muestra la ruta física local donde se almacenan los paquetes descargados con botón directo para abrirla en el Explorador de Windows mediante `@tauri-apps/plugin-opener`.
- **Listado de Paquetes:** Tabla con nombre del archivo, versión, tamaño en disco y timestamp de descarga.
- **Insignia de Integridad SHA-256:** Indicador visual que ratifica si el archivo local coincide exactamente con el hash criptográfico publicado por el fabricante.
- **Gestión de Espacio:** Botón para purgar instaladores antiguos y liberar almacenamiento.

---

## 15. Pantalla "Configuración"

La pantalla de Configuración organiza las directrices de privacidad, seguridad y métodos de escaneo en grupos lógicos.

```
┌──────────────────────────────────────────────────────────────────────────────────────────┐
│ CONFIGURACIÓN DEL SISTEMA                                                                │
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ GENERAL                                                                                  │
│   Iniciar DriverPilot con Windows                          [  DESACTIVADO (Recomendado) ]│
│   Minimizar a la bandeja del sistema al cerrar             [  DESACTIVADO               ]│
│   Tema visual de la interfaz                               [  Oscuro Grafito (Fijo)     ]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ ESCANEO Y ENUMERACIÓN DE HARDWARE                                                        │
│   Método de enumeración preferente                         [  SetupAPI Nativo (Win32) ▾ ]│
│   Incluir dispositivos virtuales y emuladores              [  ACTIVADO                  ]│
│   Incluir dispositivos de software del sistema             [  DESACTIVADO               ]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ SEGURIDAD Y PRIVACIDAD                                                                   │
│   Validar firma digital obligatoria en paquetes            [  ACTIVADO (Estricto)       ]│
│   Telemetría anónima o recolección de estadísticas         [  DESACTIVADO (Sin rastreo) ]│
│   Crear punto de restauración antes de aplicar cambios     [  ACTIVADO                  ]│
├──────────────────────────────────────────────────────────────────────────────────────────┤
│ DIRECTORIOS DE TRABAJO                                                                   │
│   Ruta de descargas y respaldos de controladores:                                        │
│   [ C:\Users\Gabriel\AppData\Local\DriverPilot\DriversRepo             ] [ Examinar... ] │
└──────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 16. Catálogo de Estados de la Interfaz

Para asegurar una experiencia de usuario sólida ante cualquier contingencia del sistema operativo, se han diseñado 10 estados visuales bien diferenciados:

```mermaid
flowchart TD
    State1[1. Primera Ejecución] --> State2[2. Equipo Sin Analizar]
    State2 -->|Clic en Analizar| State3[3. Análisis en Progreso]
    State3 -->|Éxito Total| State4[4. Análisis Completado]
    State3 -->|Falla Parcial| State5[5. Análisis Parcial]
    State3 -->|Error Crítico| State6[6. Error de Detección]
    State4 -->|Todos OK| State9[9. Sin Actualizaciones / Al Día]
    State4 -->|Nuevas Versiones| State10[10. Actualizaciones Pendientes]
    State4 -->|Dispositivo No Reconocido| State8[8. Metadatos Incompletos]
    State4 -->|Filtro sin coincidencias| State7[7. Búsqueda sin Resultados]
```

### 16.1 Matriz Detallada de Estados

| Estado | Descripción y Causa | Elementos Visuales | Mensaje Principal | Acción Recomendada |
| :--- | :--- | :--- | :--- | :--- |
| **1. Primera Ejecución** | La app se abre por primera vez; base de datos local limpia. | Banner de bienvenida técnico sobrio, sin datos ficticios en tarjetas (placeholders neutrales con texto *"Sin datos"*). | *"Bienvenido a DriverPilot. Tu equipo está listo para ser auditado."* | Botón "Analizar mi PC" activo en la barra inferior. |
| **2. Equipo Sin Analizar** | El usuario ha navegado sin haber iniciado el escaneo. | Tarjetas de hardware en estado reposo mostrando únicamente datos básicos de la placa y CPU provistos por el SO en el arranque. | *"El inventario de controladores aún no ha sido generado."* | Botón "Analizar mi PC" resaltado con pulso de foco. |
| **3. Análisis en Progreso** | El usuario presionó el botón de escaneo. | Spinner cian en botón inferior; barra de progreso indeterminada fina; tarjetas con efecto esqueleto tenue (*skeleton loading*). | *"Auditando controladores y buses del sistema..."* | Botón "Cancelar" visible. |
| **4. Análisis Completado** | Escaneo finalizado correctamente en todos los subsistemas. | Tarjetas pobladas con datos técnicos reales; contadores de salud activos; toast verde de éxito. | *"Auditoría completada con éxito. Se detectaron 58 dispositivos."* | Explorar tarjetas o consultar tabla de controladores. |
| **5. Análisis Parcial** | Falló la lectura de un bus secundario (ej. bloqueo de WMI o timeout de USB). | Banner de advertencia ámbar superior; dispositivos de buses funcionales visibles; buses con falla marcados con badge ámbar. | *"Análisis completado con advertencias: bus WMI no respondió."* | Botón "Ver detalles técnicos" y botón "Reintentar bus". |
| **6. Error de Detección** | Falla general de APIs Win32 o permisos de sistema bloqueados. | Vista de error con icono `DismissCircle48Regular` rojo; sin datos de hardware mostrados para evitar incoherencias. | *"No fue posible enumerar el hardware del equipo (Error 0x80070005)."* | Botón "Reintentar análisis" y botón "Copiar log de error". |
| **7. Búsqueda sin Resultados** | El usuario escribió un término que no coincide con ningún dispositivo en "Mi PC". | Ilustración minimalista de lupa; texto neutral; lista vacía. | *"No se encontraron dispositivos que coincidan con la búsqueda."* | Botón "Limpiar filtros de búsqueda". |
| **8. Metadatos Incompletos** | Dispositivo físico detectado en bus PCI/USB pero sin nombre amigable en el registro. | Tarjeta con icono de interrogación técnica; Hardware ID mostrado en fuente monospace; badge *"Dispositivo Desconocido"*. | *"Hardware detectado sin descripción de fabricante en Windows."* | Opción "Copiar Hardware ID para consulta técnica". |
| **9. Todo Actualizado** | Todos los drivers instalados cuentan con firma WHQL y no hay versiones posteriores. | Indicador verde prominente; mensaje de tranquilidad técnica. | *"Todos los controladores instalados coinciden con versiones oficiales estables."* | Botón para programar recordatorio de verificación. |
| **10. Actualiz. Pendientes** | Se han detectado actualizaciones verificadas en el catálogo oficial. | Fila de advertencia ámbar suave; número de paquetes disponibles; tabla ordenada con las actualizaciones al inicio. | *"Se encontraron 2 actualizaciones de controladores verificadas para revisión."* | Botón "Revisar controladores desactualizados". |

---

## 17. Responsive y Comportamiento de Ventana (Windows 11)

DriverPilot está concebido específicamente para el entorno de escritorio de Windows 11, respetando sus convenciones de ventana, interacción y escalado:

### 17.1 Dimensiones de Ventana
- **Resolución Inicial Recomendada:** `1100px` de ancho × `720px` de alto.
- **Resolución Mínima Permitida:** `920px` de ancho × `620px` de alto (configurada en `tauri.conf.json`).
- **Comportamiento en Maximizado:** El canvas central adopta un ancho máximo de contenido de `1600px` centrado horizontalmente para evitar que las tarjetas se estiren excesivamente en monitores Ultra-Wide (21:9 o 32:9).

### 17.2 Breakpoints y Adaptabilidad

```mermaid
graph LR
    subgraph Breakpoints
        A[Compact: 920px - 1024px] --> B[Standard: 1025px - 1440px]
        B --> C[Wide: > 1440px]
    end
```

- **Compact (920px – 1024px):**
  - La Sidebar colapsa a modo compacto de **64px** de ancho (sólo iconos con tooltips).
  - El grid del Dashboard pasa de 3 a 2 columnas de tarjetas.
  - La tabla de controladores oculta columnas secundarias (Fecha y Proveedor quedan accesibles en el panel lateral de detalles).
- **Standard (1025px – 1440px):**
  - Sidebar expandida a **240px** con logotipo, etiquetas y versión.
  - Grid del Dashboard en 2 o 3 columnas equilibradas.
  - Tabla de controladores muestra todas las columnas principales.
- **Wide (> 1440px):**
  - Grid del Dashboard en 3 columnas amplias con mayor espacio para Hardware IDs inline.
  - El panel lateral de detalles (`InlineDrawer`) puede abrirse sin comprimir la tabla principal.

### 17.3 Comportamiento de Scroll y Fijación
- **Zonas Fijas (Non-scrollable):**
  - Sidebar lateral (fija a la izquierda).
  - HeaderBar / Topbar (fija en la parte superior).
  - FixedActionBar (fija en la parte inferior, siempre visible con z-index alto).
- **Zona Desplazable (Scrollable):**
  - Únicamente el contenedor `<main>` central dispone de scroll vertical (`overflow-y: auto`).
  - Barra de scroll personalizada: ancho delgado de 6px, color `#2F3642`, hover `#414B5C`, sin flechas en los extremos.

---

## 18. Accesibilidad y Usabilidad (A11y & Usability)

DriverPilot se compromete con los estándares de accesibilidad para aplicaciones de escritorio (WCAG 2.1 nivel AA y Section 508):

### 18.1 Ratios de Contraste Cromático
- **Texto Primario (`#F3F4F6`) sobre Fondo Base (`#0B0D10`):** Ratio de contraste de **16.8:1** (supera con holgura el requisito de 4.5:1 para nivel AAA).
- **Texto Secundario (`#9CA3AF`) sobre Superficie de Tarjeta (`#181C23`):** Ratio de contraste de **6.2:1** (cumple nivel AA).
- **Acento Primario (`#00D2C4`) sobre Fondo Negro (`#0B0D10`):** Ratio de contraste de **12.4:1**.
- **Texto de Botón Primario (`#0B0D10`) sobre Fondo Cian (`#00D2C4`):** Ratio de contraste de **12.4:1**.

### 18.2 Navegación por Teclado y Foco Visible
- **Orden de Tabulación Lógico:** El foco avanza de arriba a abajo y de izquierda a derecha (Sidebar → Buscador/Filtros → Tabla/Tarjetas → Botón "Analizar mi PC").
- **Anillo de Foco Accesible:**  
  Cualquier elemento interactivo enfocado por teclado muestra un indicador nítido de 2 píxeles en color cian con separación:
  ```css
  outline: 2px solid #00D2C4;
  outline-offset: 2px;
  ```
- **Atajos de Teclado del Sistema:**
  - `Ctrl + F`: Lleva el foco inmediato a la caja de búsqueda en "Mi PC" o "Controladores".
  - `F5` o `Ctrl + R`: Activa el análisis de hardware (equivalente a presionar "Analizar mi PC").
  - `Escape`: Cierra el panel lateral de detalles o cualquier ventana modal abierta.

### 18.3 Independencia del Color (Color-Independent Status)
Ningún estado crítico de la aplicación se comunica exclusivamente a través del color. Cada indicador visual combina tres elementos:
1. **Color semántico de fondo y borde.**
2. **Icono distintivo con forma unívoca** (ej. Círculo con tilde para correcto, triángulo con signo de exclamación para advertencia, octágono o cruz para error).
3. **Texto explícito o etiqueta accesible** (ej. *"WHQL Válido"*, *"Actualización Disponible"*, *"Falta Controlador"*).

### 18.4 Compatibilidad con Escala de Pantalla (Windows High-DPI Scaling)
El diseño se implementa utilizando unidades relativas (`rem`, porcentajes y CSS Grid flexible), garantizando una renderización perfecta en configuraciones de escalado de Windows del **100%, 125%, 150%, 175% y 200%** sin fuentes borrosas ni desbordamientos de cajas.

---

## 19. Organización Modular de Componentes React

Estructura de archivos y componentes planificada para la fase de implementación, alineada estrictamente con las capas definidas en `ARCHITECTURE.md`:

```
src/
├── app/
│   ├── App.tsx                     # Shell principal que envuelve FluentProvider y AppLayout
│   ├── App.css                     # Variables CSS globales de DriverPilot
│   └── theme/
│       ├── tokens.ts               # Definición de tokens HEX y constantes cromáticas
│       └── fluentTheme.ts          # Integración con createDarkTheme de Fluent UI 9
│
├── services/
│   └── tauri/                      # Capa exclusiva de aislamiento IPC (sin llamadas directas en componentes)
│       ├── index.ts                # Barril de exportación de servicios
│       ├── hardware.ts             # Cliente tipado para comandos de hardware
│       └── drivers.ts              # Cliente tipado para comandos de controladores
│
├── shared/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AppLayout.tsx       # Disposición de 3 filas/2 columnas con CSS Grid
│   │   │   ├── Sidebar.tsx         # Barra de navegación lateral
│   │   │   ├── HeaderBar.tsx       # Topbar contextual
│   │   │   └── FixedActionBar.tsx  # Barra inferior fija para escaneo
│   │   ├── data-display/
│   │   │   ├── StatusBadge.tsx     # Badge semántico reutilizable
│   │   │   ├── TechnicalCode.tsx   # Componente para Hardware IDs con botón de copia
│   │   │   └── MetricCounter.tsx   # Tarjeta de KPI numérico
│   │   ├── feedback/
│   │   │   ├── EmptyState.tsx      # Ilustración y mensaje de estado vacío
│   │   │   ├── ErrorBanner.tsx     # Alerta de error de sistema con código Win32
│   │   │   └── LinearProgress.tsx  # Barra de progreso de escaneo
│   │   └── overlays/
│   │       ├── ConfirmModal.tsx    # Diálogo modal de confirmación
│   │       └── SideDrawer.tsx      # Envoltorio de InlineDrawer de Fluent UI
│   ├── hooks/
│   │   ├── useScanState.ts         # Hook para suscripción al estado de análisis
│   │   └── useKeyboardShortcut.ts  # Manejo centralizado de atajos (Ctrl+F, F5, Esc)
│   └── types/
│       ├── hardware.types.ts       # Modelos TypeScript de HardwareDevice, BusType, etc.
│       └── driver.types.ts         # Modelos TypeScript de DriverInfo, SignatureStatus, etc.
│
└── features/
    ├── dashboard/
    │   ├── DashboardView.tsx       # Vista completa del dashboard
    │   └── components/
    │       ├── HardwareCard.tsx    # Tarjeta de CPU, GPU, RAM, etc.
    │       └── DriverHealthBar.tsx # Bloque de contadores de salud
    ├── hardware/
    │   ├── HardwareView.tsx        # Vista de inventario de hardware
    │   └── components/
    │       ├── DeviceItem.tsx      # Fila o tarjeta de componente individual
    │       ├── DeviceFilter.tsx    # Selectores de categoría y tipo
    │       └── DeviceDrawer.tsx    # Panel lateral de detalles de Hardware ID
    ├── drivers/
    │   ├── DriversView.tsx         # Vista de auditoría de controladores
    │   └── components/
    │       ├── DriversDataGrid.tsx # Tabla con Fluent UI Table
    │       └── ReviewModal.tsx     # Modal de revisión de actualización
    ├── downloads/
    │   ├── DownloadsView.tsx       # Vista de paquetes y descargas
    │   └── components/
    │       └── PackageRow.tsx      # Fila de paquete con verificación SHA
    └── settings/
        ├── SettingsView.tsx        # Vista de preferencias
        └── components/
            └── SettingToggle.tsx   # Switch con descripción y título
```

---

## 20. Recomendaciones Técnicas para la Implementación

Para llevar a cabo la construcción del frontend respetando la arquitectura del sistema y garantizando estabilidad y rendimiento, se establecen las siguientes recomendaciones directivas:

1. **Aislamiento Absoluto de Invocaciones IPC:**  
   Ningún componente visual debe importar `@tauri-apps/api/core` directamente. Todas las interacciones deben resolverse a través de funciones puras en `src/services/tauri/`, lo que facilitará la creación de pruebas unitarias con Jest o Vitest mediante simples mocks de servicio.

2. **Utilización Canónica de Griffel (`makeStyles`):**  
   Al emplear Fluent UI 9, los estilos de componentes deben definirse mediante la API `makeStyles()` y `shorthands` de Griffel. Esto garantiza la inyección eficiente de reglas CSS atómicas y evita colisiones de selectores globales.

3. **Manejo Centralizado del Estado de Escaneo:**  
   El ciclo de vida del escaneo (`Idle` → `Scanning` → `Completed` / `Error`) debe gestionarse a través de una máquina de estados predecible (vía React Context con `useReducer` o una store ligera como `zustand`). Esto asegura que el botón inferior, los contadores de salud y las tarjetas de hardware permanezcan perfectamente sincronizados.

4. **Prevención de Renderizados Innecesarios en Tablas:**  
   En la vista de "Mi PC" y "Controladores", donde pueden coexistir entre 60 y 150 dispositivos detectados, se recomienda envolver las filas de la tabla en `React.memo` con comparadores de propiedades para garantizar desplazamientos fluidos a 60 FPS.

5. **Sanitización de Datos de Hardware:**  
   Cualquier cadena de texto proveniente de APIs de bajo nivel de Windows (WMI, Registro o SetupAPI) debe ser saneada para evitar caracteres nulos embebidos (`\0`) o espacios en blanco redundantes antes de ser presentada en la interfaz.

6. **Cumplimiento de la Política de Seguridad (CSP):**  
   Dado que `tauri.conf.json` restringe la política de seguridad a `default-src 'self'`, no se deben enlazar activos remotos (fuentes web externas, avatares de CDNs). Todos los recursos gráficos, iconos e hipervínculos deben ser locales o resolverse en el navegador predeterminado mediante el plugin `@tauri-apps/plugin-opener`.

---

*Fin de la Especificación de Diseño Visual — DriverPilot v1.0.0*
