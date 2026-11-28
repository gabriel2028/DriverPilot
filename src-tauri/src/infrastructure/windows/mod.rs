//! Adaptadores de infraestructura de Windows.
//! Encapsula toda la interacción con SetupAPI, Configuration Manager, CPUID y SMBIOS.

pub mod cpu;
pub mod devices;
pub mod memory;
pub mod pnp;
pub mod smbios;

use crate::{
    application::ports::HardwareScanner,
    domain::hardware::scan_result::{HardwareScanResult, PartialError},
};

/// Adaptador principal de escaneo de hardware para Windows.
/// Implementa el puerto `HardwareScanner` de la capa Application.
#[derive(Debug, Default)]
pub struct WindowsHardwareScanner;

impl WindowsHardwareScanner {
    pub fn new() -> Self {
        Self
    }
}

impl HardwareScanner for WindowsHardwareScanner {
    fn scan(&self) -> HardwareScanResult {
        let mut partial_errors = Vec::new();

        // 1. Timestamp ISO 8601 del análisis
        let scan_timestamp = get_current_iso8601_timestamp();

        // 2. Enumeración PnP vía SetupAPI y Configuration Manager
        let devices = match pnp::enumerate_pnp_devices() {
            Ok(devs) => devs,
            Err(e) => {
                partial_errors.push(PartialError {
                    source: "pnp".to_string(),
                    message: e,
                });
                Vec::new()
            }
        };

        // 3. Procesador vía CPUID y GetLogicalProcessorInformationEx
        let cpu = match cpu::detect_cpu() {
            Ok(c) => Some(c),
            Err(e) => {
                partial_errors.push(PartialError {
                    source: "cpu".to_string(),
                    message: e,
                });
                None
            }
        };

        // 4. Memoria, Placa Base y BIOS vía SMBIOS (GetSystemFirmwareTable)
        let (memory, motherboard, bios) = match memory::read_smbios_data() {
            Ok(parsed) => (parsed.memory, parsed.motherboard, parsed.bios),
            Err(e) => {
                partial_errors.push(PartialError {
                    source: "smbios".to_string(),
                    message: e,
                });
                (None, None, None)
            }
        };

        HardwareScanResult {
            scan_timestamp,
            devices,
            cpu,
            memory,
            motherboard,
            bios,
            partial_errors,
        }
    }
}

/// Genera un timestamp ISO 8601 en UTC utilizando la API nativa de Windows o fallback estándar.
fn get_current_iso8601_timestamp() -> String {
    #[cfg(target_os = "windows")]
    unsafe {
        let mut st = std::mem::zeroed();
        windows_sys::Win32::System::SystemInformation::GetSystemTime(&mut st);
        format!(
            "{:04}-{:02}-{:02}T{:02}:{:02}:{:02}Z",
            st.wYear, st.wMonth, st.wDay, st.wHour, st.wMinute, st.wSecond
        )
    }

    #[cfg(not(target_os = "windows"))]
    {
        use std::time::{SystemTime, UNIX_EPOCH};
        let now = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_secs();
        format!("1970-01-01T00:00:00Z+{}", now)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_scanner_instantiation() {
        let scanner = WindowsHardwareScanner::new();
        let _ = scanner;
    }

    #[test]
    fn test_iso8601_timestamp_format() {
        let ts = get_current_iso8601_timestamp();
        assert!(ts.ends_with('Z'));
        assert_eq!(ts.len(), 20); // YYYY-MM-DDTHH:MM:SSZ
    }

    #[test]
    #[cfg(target_os = "windows")]
    fn test_live_windows_hardware_scanner_non_empty() {
        let scanner = WindowsHardwareScanner::new();
        let result = scanner.scan();
        // El timestamp debe ser un ISO 8601 válido
        assert!(!result.scan_timestamp.is_empty());
        // En Windows real, al menos debe haber dispositivos PnP presentes
        assert!(
            !result.devices.is_empty(),
            "Debe detectar al menos un dispositivo PnP en Windows"
        );
        // Verificamos que los dispositivos tienen IDs únicos no vacíos
        for dev in &result.devices {
            assert!(!dev.id.is_empty());
            assert!(!dev.device_instance_id.is_empty());
        }
        // CPU debe haberse detectado mediante CPUID
        assert!(
            result.cpu.is_some(),
            "CPUID debe detectar el procesador en Windows x86_64"
        );
    }
}
