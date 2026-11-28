use serde::{Deserialize, Serialize};

use crate::domain::hardware::{
    cpu::CpuInfo,
    device::{DeviceCategory, DeviceClassification, DeviceStatus, HardwareDevice},
    memory::{MemoryInfo, MemoryModule},
    motherboard::{BiosInfo, MotherboardInfo},
    scan_result::{HardwareScanResult, PartialError},
};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HardwareDeviceDto {
    pub id: String,
    pub name: String,
    pub category: String,
    /// Clasificación física / virtual / software / unknown.
    pub device_type: String,
    pub manufacturer: String,
    pub model: Option<String>,
    pub device_instance_id: String,
    pub hardware_ids: Vec<String>,
    pub compatible_ids: Vec<String>,
    /// Descripción localizada del estado PnP.
    pub status_description: String,
    /// Clave de estado PnP (ej. "ok", "disabled", "driver_not_installed").
    pub pnp_status: String,
    pub has_driver: bool,
    pub driver_version: Option<String>,
    pub driver_date: Option<String>,
    pub driver_provider: Option<String>,
    /// True únicamente cuando el estado es Ok (sin problemas).
    pub is_verified_by_system: bool,
    pub location: Option<String>,
    /// Código de problema CM_PROB_* real obtenido de Windows.
    pub error_code: Option<u32>,
}

impl From<HardwareDevice> for HardwareDeviceDto {
    fn from(device: HardwareDevice) -> Self {
        let category = match device.category {
            DeviceCategory::Processor => "processor",
            DeviceCategory::Motherboard => "motherboard",
            DeviceCategory::Gpu => "gpu",
            DeviceCategory::Memory => "memory",
            DeviceCategory::Storage => "storage",
            DeviceCategory::Network => "network",
            DeviceCategory::Audio => "audio",
            DeviceCategory::Usb => "usb",
            DeviceCategory::Other => "other",
        }
        .to_string();

        let device_type = match device.classification {
            DeviceClassification::Physical => "physical",
            DeviceClassification::Virtual => "virtual",
            DeviceClassification::Software => "software",
            DeviceClassification::Unknown => "unknown",
        }
        .to_string();

        let pnp_status = match &device.status {
            DeviceStatus::Ok => "ok",
            DeviceStatus::Disabled => "disabled",
            DeviceStatus::DriverNotInstalled => "driver_not_installed",
            DeviceStatus::DriverFailedStart => "driver_failed_start",
            DeviceStatus::NotConfigured => "not_configured",
            DeviceStatus::FailedPostStart => "failed_post_start",
            DeviceStatus::UnknownProblem(_) => "unknown_problem",
        }
        .to_string();

        let status_description = device.status.description().to_string();
        let error_code = device.status.error_code();
        let is_verified_by_system = matches!(device.status, DeviceStatus::Ok);
        let has_driver = device.has_driver();

        HardwareDeviceDto {
            id: device.id,
            name: device.name,
            category,
            device_type,
            manufacturer: device.manufacturer,
            model: None,
            device_instance_id: device.device_instance_id,
            hardware_ids: device.hardware_ids,
            compatible_ids: device.compatible_ids,
            status_description,
            pnp_status,
            has_driver,
            driver_version: device.driver_version,
            driver_date: device.driver_date,
            driver_provider: device.driver_provider,
            is_verified_by_system,
            location: device.location,
            error_code,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct CpuInfoDto {
    pub vendor: String,
    pub brand_name: String,
    pub physical_cores: u32,
    pub logical_processors: u32,
}

impl From<CpuInfo> for CpuInfoDto {
    fn from(cpu: CpuInfo) -> Self {
        CpuInfoDto {
            vendor: cpu.vendor,
            brand_name: cpu.brand_name,
            physical_cores: cpu.physical_cores,
            logical_processors: cpu.logical_processors,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MemoryModuleDto {
    pub bank_label: Option<String>,
    pub capacity_mb: Option<u64>,
    pub speed_mhz: Option<u32>,
    pub memory_type: String,
    pub manufacturer: Option<String>,
}

impl From<MemoryModule> for MemoryModuleDto {
    fn from(m: MemoryModule) -> Self {
        MemoryModuleDto {
            bank_label: m.bank_label,
            capacity_mb: m.capacity_mb,
            speed_mhz: m.speed_mhz,
            memory_type: m.memory_type.as_str().to_string(),
            manufacturer: m.manufacturer,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MemoryInfoDto {
    pub total_capacity_mb: u64,
    pub modules: Vec<MemoryModuleDto>,
    pub installed_module_count: usize,
}

impl From<MemoryInfo> for MemoryInfoDto {
    fn from(mem: MemoryInfo) -> Self {
        let installed = mem.installed_module_count();
        MemoryInfoDto {
            total_capacity_mb: mem.total_capacity_mb,
            modules: mem.modules.into_iter().map(MemoryModuleDto::from).collect(),
            installed_module_count: installed,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct MotherboardInfoDto {
    pub manufacturer: Option<String>,
    pub product: Option<String>,
    pub system_manufacturer: Option<String>,
    pub system_name: Option<String>,
}

impl From<MotherboardInfo> for MotherboardInfoDto {
    fn from(mb: MotherboardInfo) -> Self {
        MotherboardInfoDto {
            manufacturer: mb.manufacturer,
            product: mb.product,
            system_manufacturer: mb.system_manufacturer,
            system_name: mb.system_name,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct BiosInfoDto {
    pub vendor: Option<String>,
    pub version: Option<String>,
    pub release_date: Option<String>,
}

impl From<BiosInfo> for BiosInfoDto {
    fn from(bios: BiosInfo) -> Self {
        BiosInfoDto {
            vendor: bios.vendor,
            version: bios.version,
            release_date: bios.release_date,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PartialErrorDto {
    pub source: String,
    pub message: String,
}

impl From<PartialError> for PartialErrorDto {
    fn from(pe: PartialError) -> Self {
        PartialErrorDto {
            source: pe.source,
            message: pe.message,
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HardwareScanResultDto {
    pub scan_timestamp: String,
    pub devices: Vec<HardwareDeviceDto>,
    pub cpu: Option<CpuInfoDto>,
    pub memory: Option<MemoryInfoDto>,
    pub motherboard: Option<MotherboardInfoDto>,
    pub bios: Option<BiosInfoDto>,
    pub partial_errors: Vec<PartialErrorDto>,
    pub total_devices_count: usize,
    pub devices_ok_count: usize,
    pub devices_with_issues_count: usize,
    pub devices_without_driver_count: usize,
    pub devices_with_problems_count: usize,
}

impl From<HardwareScanResult> for HardwareScanResultDto {
    fn from(res: HardwareScanResult) -> Self {
        let total_devices_count = res.devices.len();
        let devices_ok_count = res.devices_ok();
        let devices_with_issues_count = res.devices_with_issues();
        let devices_without_driver_count = res.devices_without_driver();
        let devices_with_problems_count = res.devices_with_problems();

        HardwareScanResultDto {
            scan_timestamp: res.scan_timestamp,
            devices: res
                .devices
                .into_iter()
                .map(HardwareDeviceDto::from)
                .collect(),
            cpu: res.cpu.map(CpuInfoDto::from),
            memory: res.memory.map(MemoryInfoDto::from),
            motherboard: res.motherboard.map(MotherboardInfoDto::from),
            bios: res.bios.map(BiosInfoDto::from),
            partial_errors: res
                .partial_errors
                .into_iter()
                .map(PartialErrorDto::from)
                .collect(),
            total_devices_count,
            devices_ok_count,
            devices_with_issues_count,
            devices_without_driver_count,
            devices_with_problems_count,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_dto_serialization_camel_case() {
        let dto = HardwareDeviceDto {
            id: "dp_123".to_string(),
            name: "Test Device".to_string(),
            category: "gpu".to_string(),
            device_type: "physical".to_string(),
            manufacturer: "NVIDIA".to_string(),
            model: None,
            device_instance_id: "PCI\\VEN_10DE".to_string(),
            hardware_ids: vec!["PCI\\VEN_10DE".to_string()],
            compatible_ids: vec![],
            status_description: "Funcionando correctamente".to_string(),
            pnp_status: "ok".to_string(),
            has_driver: true,
            driver_version: Some("551.23".to_string()),
            driver_date: Some("2024-01-15".to_string()),
            driver_provider: Some("NVIDIA".to_string()),
            is_verified_by_system: true,
            location: None,
            error_code: None,
        };

        let json = serde_json::to_string(&dto).expect("failed to serialize");
        assert!(json.contains("\"deviceType\":\"physical\""));
        assert!(json.contains("\"hasDriver\":true"));
        assert!(json.contains("\"deviceInstanceId\":"));
        assert!(json.contains("\"driverVersion\":\"551.23\""));
        assert!(json.contains("\"pnpStatus\":\"ok\""));
    }

    // --- Prueba 6: Textos de interfaz corresponden a códigos reales ---
    #[test]
    fn test_pnp_status_keys_match_codes() {
        use crate::domain::hardware::device::{
            DeviceCategory, DeviceClassification, DeviceStatus, HardwareDevice,
        };

        let make = |status: DeviceStatus| -> HardwareDeviceDto {
            HardwareDeviceDto::from(HardwareDevice {
                id: "x".to_string(),
                name: "X".to_string(),
                manufacturer: "X".to_string(),
                pnp_class: "System".to_string(),
                class_guid: "{0}".to_string(),
                device_instance_id: "X\\0".to_string(),
                hardware_ids: vec![],
                compatible_ids: vec![],
                category: DeviceCategory::Other,
                classification: DeviceClassification::Unknown,
                status,
                driver_version: None,
                driver_date: None,
                driver_provider: None,
                location: None,
            })
        };

        let ok = make(DeviceStatus::Ok);
        assert_eq!(ok.pnp_status, "ok");
        assert_eq!(ok.error_code, None);

        let disabled = make(DeviceStatus::Disabled);
        assert_eq!(disabled.pnp_status, "disabled");
        assert_eq!(disabled.error_code, Some(22));

        let no_driver = make(DeviceStatus::DriverNotInstalled);
        assert_eq!(no_driver.pnp_status, "driver_not_installed");
        assert_eq!(no_driver.error_code, Some(28));

        let failed_start = make(DeviceStatus::DriverFailedStart);
        assert_eq!(failed_start.pnp_status, "driver_failed_start");
        assert_eq!(failed_start.error_code, Some(10));
    }

    #[test]
    fn test_scan_result_dto_counts() {
        use crate::domain::hardware::device::{
            DeviceCategory, DeviceClassification, DeviceStatus, HardwareDevice,
        };

        let dev1 = HardwareDevice {
            id: "d1".to_string(),
            name: "Dev 1".to_string(),
            manufacturer: "M1".to_string(),
            pnp_class: "Display".to_string(),
            class_guid: "{0}".to_string(),
            device_instance_id: "PCI\\1".to_string(),
            hardware_ids: vec![],
            compatible_ids: vec![],
            category: DeviceCategory::Gpu,
            classification: DeviceClassification::Physical,
            status: DeviceStatus::Ok,
            driver_version: Some("1.0".to_string()),
            driver_date: None,
            driver_provider: None,
            location: None,
        };

        let dev2 = HardwareDevice {
            id: "d2".to_string(),
            name: "Dev 2 (HPET)".to_string(),
            manufacturer: "M2".to_string(),
            pnp_class: "System".to_string(),
            class_guid: "{0}".to_string(),
            device_instance_id: "ACPI\\PNP0103\\0".to_string(),
            hardware_ids: vec![],
            compatible_ids: vec![],
            category: DeviceCategory::Other,
            classification: DeviceClassification::Physical,
            status: DeviceStatus::Disabled,
            driver_version: Some("10.0".to_string()),
            driver_date: None,
            driver_provider: None,
            location: None,
        };

        let dev3 = HardwareDevice {
            id: "d3".to_string(),
            name: "Dev 3".to_string(),
            manufacturer: "M3".to_string(),
            pnp_class: "Unknown".to_string(),
            class_guid: "{0}".to_string(),
            device_instance_id: "PCI\\2".to_string(),
            hardware_ids: vec![],
            compatible_ids: vec![],
            category: DeviceCategory::Other,
            classification: DeviceClassification::Physical,
            status: DeviceStatus::DriverNotInstalled,
            driver_version: None,
            driver_date: None,
            driver_provider: None,
            location: None,
        };

        let result = HardwareScanResult {
            scan_timestamp: "2026-01-01T00:00:00Z".to_string(),
            devices: vec![dev1, dev2, dev3],
            cpu: None,
            memory: None,
            motherboard: None,
            bios: None,
            partial_errors: vec![],
        };

        let dto = HardwareScanResultDto::from(result);
        assert_eq!(dto.total_devices_count, 3);
        assert_eq!(dto.devices_ok_count, 1);
        assert_eq!(dto.devices_with_problems_count, 1); // dev2 (code 22)
        assert_eq!(dto.devices_without_driver_count, 1); // dev3 (code 28)
        assert_eq!(dto.devices_with_issues_count, 2);

        // Suma de categorías excluyentes:
        assert_eq!(
            dto.devices_ok_count
                + dto.devices_with_problems_count
                + dto.devices_without_driver_count,
            dto.total_devices_count
        );
    }
}
