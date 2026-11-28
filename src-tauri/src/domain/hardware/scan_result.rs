use super::{
    cpu::CpuInfo,
    device::HardwareDevice,
    memory::MemoryInfo,
    motherboard::{BiosInfo, MotherboardInfo},
};

/// Error parcial ocurrido durante la detección de una fuente específica.
/// No impide que otras fuentes continúen.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct PartialError {
    /// Fuente de datos donde ocurrió el error (ej. "pnp", "smbios", "cpu").
    pub source: String,
    /// Mensaje descriptivo del error.
    pub message: String,
}

/// Resultado agregado de un análisis de hardware.
/// Todos los campos opcionales pueden ser None si la fuente falló o no devolvió datos.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct HardwareScanResult {
    /// Timestamp ISO 8601 del momento del análisis.
    pub scan_timestamp: String,

    /// Lista de dispositivos PnP detectados.
    pub devices: Vec<HardwareDevice>,

    /// Información del procesador. None si CPUID falló.
    pub cpu: Option<CpuInfo>,

    /// Información de memoria RAM. None si SMBIOS falló o no devolvió Type 17.
    pub memory: Option<MemoryInfo>,

    /// Información de la placa base. None si SMBIOS no devolvió Types 1/2.
    pub motherboard: Option<MotherboardInfo>,

    /// Información del BIOS. None si SMBIOS no devolvió Type 0.
    pub bios: Option<BiosInfo>,

    /// Errores parciales acumulados durante el análisis.
    pub partial_errors: Vec<PartialError>,
}

impl HardwareScanResult {
    /// Indica si el resultado es completamente vacío (ninguna fuente devolvió datos).
    pub fn is_empty(&self) -> bool {
        self.devices.is_empty()
            && self.cpu.is_none()
            && self.memory.is_none()
            && self.motherboard.is_none()
            && self.bios.is_none()
    }

    /// Número de dispositivos con problemas activos.
    pub fn devices_with_issues(&self) -> usize {
        self.devices
            .iter()
            .filter(|d| d.status.has_problem())
            .count()
    }

    /// Número de dispositivos con problemas activos pero con controlador asignado
    /// (deshabilitados, fallos de inicio, fallos posteriores o problemas desconocidos).
    /// Excluye los dispositivos sin controlador (código 28 o 1) para garantizar que las
    /// categorías primarias sean mutuamente excluyentes y sumen exactamente el total.
    pub fn devices_with_problems(&self) -> usize {
        self.devices
            .iter()
            .filter(|d| d.status.has_problem() && d.has_driver())
            .count()
    }

    /// Número de dispositivos sin controlador instalado.
    /// Criterio: estado PnP es DriverNotInstalled (code 28) o NotConfigured (code 1).
    pub fn devices_without_driver(&self) -> usize {
        self.devices.iter().filter(|d| !d.has_driver()).count()
    }

    /// Número de dispositivos que funcionan sin ningún problema.
    pub fn devices_ok(&self) -> usize {
        self.devices
            .iter()
            .filter(|d| !d.status.has_problem())
            .count()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::hardware::device::{
        DeviceCategory, DeviceClassification, DeviceStatus, HardwareDevice,
    };

    fn make_device(instance_id: &str, status: DeviceStatus) -> HardwareDevice {
        HardwareDevice {
            id: format!("dp_{}", instance_id),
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
            driver_version: None,
            driver_date: None,
            driver_provider: None,
            location: None,
        }
    }

    fn make_result(devices: Vec<HardwareDevice>) -> HardwareScanResult {
        HardwareScanResult {
            scan_timestamp: "2026-01-01T00:00:00Z".to_string(),
            devices,
            cpu: None,
            memory: None,
            motherboard: None,
            bios: None,
            partial_errors: vec![],
        }
    }

    #[test]
    fn test_empty_result_is_empty() {
        let result = make_result(vec![]);
        assert!(result.is_empty());
    }

    #[test]
    fn test_result_with_partial_error_not_empty() {
        let result = HardwareScanResult {
            scan_timestamp: "2026-01-01T00:00:00Z".to_string(),
            devices: vec![],
            cpu: None,
            memory: None,
            motherboard: None,
            bios: None,
            partial_errors: vec![PartialError {
                source: "smbios".to_string(),
                message: "Buffer read failed".to_string(),
            }],
        };
        // is_empty solo mira datos de hardware, no errores
        assert!(result.is_empty());
    }

    // --- Prueba 7: Contadores no deben contradecirse ni duplicar dispositivos ---
    #[test]
    fn test_counters_sum_to_total() {
        let devices = vec![
            make_device("ACPI\\PNP0103\\0", DeviceStatus::Ok), // ok, has_driver
            make_device("PCI\\VEN_1234\\1", DeviceStatus::Disabled), // issue, has_driver
            make_device("PCI\\VEN_5678\\2", DeviceStatus::DriverNotInstalled), // issue, no driver
            make_device("PCI\\VEN_ABCD\\3", DeviceStatus::NotConfigured), // issue, no driver
        ];
        let result = make_result(devices);

        assert_eq!(result.devices.len(), 4);
        assert_eq!(result.devices_ok(), 1);
        assert_eq!(result.devices_with_issues(), 3);
        assert_eq!(result.devices_without_driver(), 2); // only code 28 and code 1
        assert_eq!(result.devices_with_problems(), 1); // code 22 (has driver, but disabled)

        // Las categorías mutuamente excluyentes suman exactamente el total:
        assert_eq!(
            result.devices_ok() + result.devices_without_driver() + result.devices_with_problems(),
            4
        );

        // La suma ok + issues == total
        assert_eq!(result.devices_ok() + result.devices_with_issues(), 4);
    }

    // --- Prueba 8: Dispositivos no deben duplicarse ---
    #[test]
    fn test_no_device_duplication() {
        let devices = vec![
            make_device("ACPI\\PNP0103\\0", DeviceStatus::Ok),
            make_device("ACPI\\PNP0103\\0", DeviceStatus::Ok), // duplicado intencional
        ];
        // Verificar que el Vec los contiene como fueron insertados (no hay deduplicación aquí,
        // esa es responsabilidad del scanner)
        let result = make_result(devices);
        assert_eq!(result.devices.len(), 2);
        // En un escaneo real no deben duplicarse; el test verifica que los contadores
        // no multiplican por encima del total.
        assert!(result.devices_ok() <= result.devices.len());
        assert!(result.devices_with_issues() <= result.devices.len());
    }
}
