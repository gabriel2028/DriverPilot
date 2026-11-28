/// Clasificación del tipo de dispositivo de hardware.
/// Se asigna de forma conservadora usando múltiples señales.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeviceClassification {
    Physical,
    Virtual,
    Software,
    Unknown,
}

/// Estado operativo de un dispositivo según CM_Get_DevNode_Status.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeviceStatus {
    /// El dispositivo está operativo y sin problemas.
    Ok,
    /// El dispositivo está deshabilitado (CM_PROB_DISABLED / code 22).
    Disabled,
    /// El controlador no está instalado (CM_PROB_FAILED_INSTALL / code 28).
    DriverNotInstalled,
    /// El controlador no pudo iniciarse (CM_PROB_FAILED_START / code 10).
    DriverFailedStart,
    /// Sin controlador asignado (CM_PROB_NOT_CONFIGURED / code 1).
    NotConfigured,
    /// Fallo posterior al inicio del controlador (CM_PROB_FAILED_POST_START / code 43).
    FailedPostStart,
    /// Código de problema desconocido; se conserva el valor numérico original.
    UnknownProblem(u32),
}

impl DeviceStatus {
    /// Construye el estado a partir del código CM_PROB_* y los flags del nodo.
    pub fn from_devnode(has_problem: bool, problem_code: u32) -> Self {
        if !has_problem {
            return DeviceStatus::Ok;
        }
        match problem_code {
            1 => DeviceStatus::NotConfigured,
            10 => DeviceStatus::DriverFailedStart,
            22 => DeviceStatus::Disabled,
            28 => DeviceStatus::DriverNotInstalled,
            43 => DeviceStatus::FailedPostStart,
            other => DeviceStatus::UnknownProblem(other),
        }
    }

    /// Devuelve true si el dispositivo tiene un problema activo.
    pub fn has_problem(&self) -> bool {
        !matches!(self, DeviceStatus::Ok)
    }

    /// Descripción localizada del estado; solo para códigos conocidos.
    pub fn description(&self) -> &'static str {
        match self {
            DeviceStatus::Ok => "Funcionando correctamente",
            DeviceStatus::Disabled => "Deshabilitado",
            DeviceStatus::DriverNotInstalled => "Controlador no instalado",
            DeviceStatus::DriverFailedStart => "El controlador no pudo iniciarse",
            DeviceStatus::NotConfigured => "Sin controlador asignado",
            DeviceStatus::FailedPostStart => "Fallo posterior al inicio del controlador",
            DeviceStatus::UnknownProblem(_) => "Problema desconocido",
        }
    }

    /// Código numérico del problema, si aplica.
    pub fn error_code(&self) -> Option<u32> {
        match self {
            DeviceStatus::Ok => None,
            DeviceStatus::NotConfigured => Some(1),
            DeviceStatus::DriverFailedStart => Some(10),
            DeviceStatus::Disabled => Some(22),
            DeviceStatus::DriverNotInstalled => Some(28),
            DeviceStatus::FailedPostStart => Some(43),
            DeviceStatus::UnknownProblem(code) => Some(*code),
        }
    }
}

/// Categoría funcional del dispositivo.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
#[serde(rename_all = "snake_case")]
pub enum DeviceCategory {
    Processor,
    Motherboard,
    Gpu,
    Memory,
    Storage,
    Network,
    Audio,
    Usb,
    Other,
}

impl DeviceCategory {
    pub fn from_class_name(class: &str) -> Self {
        match class.to_lowercase().as_str() {
            "processor" => DeviceCategory::Processor,
            "display" => DeviceCategory::Gpu,
            "diskdrive" | "cdrom" | "fdc" | "volume" | "floppydisk" => DeviceCategory::Storage,
            "net" => DeviceCategory::Network,
            "media" | "audio" | "audioendpoint" => DeviceCategory::Audio,
            "usb" | "usbdevice" | "usbhub" => DeviceCategory::Usb,
            "computer" | "mainboard" | "baseboardmanufacturer" => DeviceCategory::Motherboard,
            _ => DeviceCategory::Other,
        }
    }
}

/// Entidad de dominio que representa un dispositivo de hardware detectado.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct HardwareDevice {
    /// Identificador único generado por DriverPilot (hash del instance_id).
    pub id: String,

    /// Nombre descriptivo del dispositivo.
    pub name: String,

    /// Fabricante reportado por el sistema.
    pub manufacturer: String,

    /// Clase PnP (ej. "Display", "Net", "DiskDrive").
    pub pnp_class: String,

    /// GUID de clase PnP.
    pub class_guid: String,

    /// Identificador de instancia del dispositivo (único en el sistema).
    pub device_instance_id: String,

    /// Hardware IDs del dispositivo (en orden de especificidad descendente).
    pub hardware_ids: Vec<String>,

    /// Compatible IDs del dispositivo.
    pub compatible_ids: Vec<String>,

    /// Categoría funcional derivada.
    pub category: DeviceCategory,

    /// Clasificación del tipo de dispositivo.
    pub classification: DeviceClassification,

    /// Estado operativo según Configuration Manager.
    pub status: DeviceStatus,

    /// Versión del controlador instalado, si disponible.
    pub driver_version: Option<String>,

    /// Fecha del controlador (formato YYYY-MM-DD), si disponible.
    pub driver_date: Option<String>,

    /// Proveedor del controlador, si disponible.
    pub driver_provider: Option<String>,

    /// Información de ubicación del dispositivo en el bus.
    pub location: Option<String>,
}

impl HardwareDevice {
    /// Indica si el dispositivo tiene un controlador activo.
    ///
    /// La evidencia principal es el estado PnP, NO la presencia de driver_version.
    /// Un dispositivo puede tener controlador y no exponer DriverVersion (ej. ACPI, System).
    /// Un dispositivo deshabilitado (code 22) sí tiene controlador asignado.
    pub fn has_driver(&self) -> bool {
        !matches!(
            self.status,
            DeviceStatus::DriverNotInstalled | DeviceStatus::NotConfigured
        )
    }

    /// Indica si el dispositivo es un pseudo-nodo del sistema que no representa
    /// hardware auditable (ej. HTREE\ROOT\0).
    pub fn is_system_pseudo_node(&self) -> bool {
        self.device_instance_id
            .eq_ignore_ascii_case("HTREE\\ROOT\\0")
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_device_status_ok_when_no_problem() {
        let status = DeviceStatus::from_devnode(false, 0);
        assert_eq!(status, DeviceStatus::Ok);
        assert!(!status.has_problem());
        assert_eq!(status.error_code(), None);
    }

    #[test]
    fn test_device_status_known_codes() {
        assert_eq!(
            DeviceStatus::from_devnode(true, 1),
            DeviceStatus::NotConfigured
        );
        assert_eq!(
            DeviceStatus::from_devnode(true, 10),
            DeviceStatus::DriverFailedStart
        );
        assert_eq!(DeviceStatus::from_devnode(true, 22), DeviceStatus::Disabled);
        assert_eq!(
            DeviceStatus::from_devnode(true, 28),
            DeviceStatus::DriverNotInstalled
        );
        assert_eq!(
            DeviceStatus::from_devnode(true, 43),
            DeviceStatus::FailedPostStart
        );
    }

    #[test]
    fn test_device_status_unknown_code_preserved() {
        let status = DeviceStatus::from_devnode(true, 99);
        assert_eq!(status, DeviceStatus::UnknownProblem(99));
        assert_eq!(status.error_code(), Some(99));
        assert!(status.has_problem());
    }

    #[test]
    fn test_device_category_from_class_name() {
        assert_eq!(
            DeviceCategory::from_class_name("Display"),
            DeviceCategory::Gpu
        );
        assert_eq!(
            DeviceCategory::from_class_name("Net"),
            DeviceCategory::Network
        );
        assert_eq!(
            DeviceCategory::from_class_name("DiskDrive"),
            DeviceCategory::Storage
        );
        assert_eq!(DeviceCategory::from_class_name("USB"), DeviceCategory::Usb);
        assert_eq!(
            DeviceCategory::from_class_name("Media"),
            DeviceCategory::Audio
        );
        assert_eq!(
            DeviceCategory::from_class_name("SomeRandomClass"),
            DeviceCategory::Other
        );
    }

    #[test]
    fn test_device_status_error_codes() {
        assert_eq!(DeviceStatus::NotConfigured.error_code(), Some(1));
        assert_eq!(DeviceStatus::DriverFailedStart.error_code(), Some(10));
        assert_eq!(DeviceStatus::Disabled.error_code(), Some(22));
        assert_eq!(DeviceStatus::DriverNotInstalled.error_code(), Some(28));
        assert_eq!(DeviceStatus::FailedPostStart.error_code(), Some(43));
    }

    fn make_test_device(
        instance_id: &str,
        status: DeviceStatus,
        driver_version: Option<&str>,
    ) -> HardwareDevice {
        HardwareDevice {
            id: "test_id".to_string(),
            name: "Test Device".to_string(),
            manufacturer: "Test Corp".to_string(),
            pnp_class: "System".to_string(),
            class_guid: "{00000000-0000-0000-0000-000000000000}".to_string(),
            device_instance_id: instance_id.to_string(),
            hardware_ids: vec![],
            compatible_ids: vec![],
            category: DeviceCategory::Other,
            classification: DeviceClassification::Unknown,
            status,
            driver_version: driver_version.map(str::to_string),
            driver_date: None,
            driver_provider: None,
            location: None,
        }
    }

    // --- Prueba 1: HTREE\ROOT\0 no debe generar falso positivo ---
    #[test]
    fn test_htree_root_is_pseudo_node() {
        let device = make_test_device("HTREE\\ROOT\\0", DeviceStatus::Ok, None);
        assert!(device.is_system_pseudo_node());
    }

    #[test]
    fn test_normal_device_is_not_pseudo_node() {
        let device = make_test_device(
            "ACPI\\PNP0103\\2&DABA3FF&0",
            DeviceStatus::Ok,
            Some("10.0.26100.9974"),
        );
        assert!(!device.is_system_pseudo_node());
    }

    // --- Prueba 2: HPET con code 22 → Disabled, tiene controlador ---
    #[test]
    fn test_hpet_disabled_has_driver() {
        let device = make_test_device(
            "ACPI\\PNP0103\\2&DABA3FF&0",
            DeviceStatus::Disabled,
            Some("10.0.26100.9974"),
        );
        // Deshabilitado pero con controlador asignado (code 22 ≠ code 28)
        assert!(device.has_driver());
        assert_eq!(device.status.error_code(), Some(22));
    }

    // --- Prueba 3: Código 28 → sin controlador ---
    #[test]
    fn test_code_28_no_driver() {
        let device = make_test_device(
            "PCI\\VEN_1234&DEV_5678\\1",
            DeviceStatus::DriverNotInstalled,
            None,
        );
        assert!(!device.has_driver());
    }

    // --- Prueba 4: Código 10 → error de inicio, pero controlador asignado ---
    #[test]
    fn test_code_10_has_driver_assigned() {
        let device = make_test_device(
            "PCI\\VEN_ABCD&DEV_0001\\1",
            DeviceStatus::DriverFailedStart,
            Some("1.0.0"),
        );
        // El controlador está instalado aunque no pudo iniciarse
        assert!(device.has_driver());
        assert_eq!(device.status.error_code(), Some(10));
    }

    // --- Prueba 5: Sin DriverVersion pero estado Ok → tiene controlador ---
    #[test]
    fn test_no_driver_version_but_ok_status_has_driver() {
        // Muchos dispositivos ACPI/System no exponen DriverVersion pero funcionan correctamente.
        let device = make_test_device("ACPI\\PNP0A03\\0", DeviceStatus::Ok, None);
        assert!(device.has_driver());
    }

    // --- Prueba 5b: Sin DriverVersion y estado NotConfigured → sin controlador ---
    #[test]
    fn test_no_driver_version_not_configured_no_driver() {
        let device = make_test_device(
            "PCI\\VEN_DEAD&DEV_BEEF\\1",
            DeviceStatus::NotConfigured,
            None,
        );
        assert!(!device.has_driver());
    }
}
