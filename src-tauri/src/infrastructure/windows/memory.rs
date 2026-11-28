//! Adaptador de memoria para Windows.
//! Utiliza GetSystemFirmwareTable para obtener datos SMBIOS y los parsea
//! mediante el módulo smbios.rs.

use super::smbios::{SmbiosParsed, parse_smbios};
use crate::domain::hardware::{
    memory::MemoryInfo,
    motherboard::{BiosInfo, MotherboardInfo},
};

/// Resultado combinado de las lecturas SMBIOS.
pub struct SmbiosData {
    pub memory: Option<MemoryInfo>,
    pub motherboard: Option<MotherboardInfo>,
    pub bios: Option<BiosInfo>,
}

/// Obtiene datos del firmware SMBIOS y los parsea.
/// Falla de forma controlada si GetSystemFirmwareTable no está disponible o devuelve error.
pub fn read_smbios_data() -> Result<SmbiosParsed, String> {
    let raw = get_firmware_table_raw()?;
    parse_smbios(&raw).map_err(|e| format!("Error al parsear SMBIOS: {}", e))
}

/// Obtiene el buffer raw de SMBIOS mediante GetSystemFirmwareTable.
#[cfg(target_os = "windows")]
fn get_firmware_table_raw() -> Result<Vec<u8>, String> {
    use windows_sys::Win32::System::SystemInformation::GetSystemFirmwareTable;

    // 'RSMB' como FirmwareTableProviderSignature (little-endian = 0x52534D42)
    const RSMB: u32 = 0x52534D42;

    // Primera llamada para obtener el tamaño necesario
    let size = unsafe { GetSystemFirmwareTable(RSMB, 0, std::ptr::null_mut(), 0) };

    if size == 0 {
        return Err(
            "GetSystemFirmwareTable devolvió tamaño 0 (SMBIOS no disponible o sin permisos)"
                .to_string(),
        );
    }

    let mut buffer: Vec<u8> = vec![0u8; size as usize];
    let written = unsafe { GetSystemFirmwareTable(RSMB, 0, buffer.as_mut_ptr() as *mut _, size) };

    if written == 0 || written > size {
        return Err(format!(
            "GetSystemFirmwareTable falló (escrito={}, esperado={})",
            written, size
        ));
    }

    buffer.truncate(written as usize);
    Ok(buffer)
}

#[cfg(not(target_os = "windows"))]
fn get_firmware_table_raw() -> Result<Vec<u8>, String> {
    Err("GetSystemFirmwareTable solo está disponible en Windows".to_string())
}

#[cfg(test)]
mod tests {
    use crate::infrastructure::windows::smbios::parse_smbios;

    // Test que el parser puede procesar datos vacíos de SMBIOS correctamente
    // sin depender de hardware físico.
    #[test]
    fn test_parse_smbios_with_empty_table() {
        // Header con table_length = 0
        let buf = vec![0u8; 8];
        let result = parse_smbios(&buf);
        // Puede ser Ok con datos vacíos o Err — ambos son válidos.
        // Lo importante es que no entre en pánico.
        match result {
            Ok(parsed) => {
                assert!(parsed.bios.is_none());
                assert!(parsed.memory.is_none());
            }
            Err(_) => {
                // Aceptable si el buffer vacío es detectado como inválido
            }
        }
    }
}
