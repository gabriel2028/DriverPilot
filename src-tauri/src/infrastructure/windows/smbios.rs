//! Parser de estructuras SMBIOS.
//! Recibe el buffer raw de GetSystemFirmwareTable('RSMB', 0, ...) y extrae
//! los datos de las tablas Type 0 (BIOS), Type 1 (System), Type 2 (Baseboard)
//! y Type 17 (Memory Device).
//!
//! Diseñado para ser completamente testeable sin hardware físico.

use crate::domain::hardware::{
    memory::{MemoryInfo, MemoryModule, MemoryType},
    motherboard::{BiosInfo, MotherboardInfo},
};

/// Error de parsing SMBIOS.
#[derive(Debug, Clone)]
pub enum SmbiosError {
    BufferTooSmall,
    InvalidSignature,
    StructureCorrupted,
}

impl std::fmt::Display for SmbiosError {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            SmbiosError::BufferTooSmall => write!(f, "Buffer SMBIOS demasiado pequeño"),
            SmbiosError::InvalidSignature => write!(f, "Firma del buffer SMBIOS inválida"),
            SmbiosError::StructureCorrupted => write!(f, "Estructura SMBIOS corrupta o truncada"),
        }
    }
}

/// Resultado parcial del parsing SMBIOS.
#[derive(Debug, Default)]
pub struct SmbiosParsed {
    pub bios: Option<BiosInfo>,
    pub motherboard: Option<MotherboardInfo>,
    pub memory: Option<MemoryInfo>,
}

/// Cabecera del buffer RSMB devuelto por GetSystemFirmwareTable.
/// Los primeros 8 bytes son el encabezado de la firma antes de los datos SMBIOS.
#[allow(dead_code)]
#[repr(C, packed)]
struct RawSmbiosHeader {
    _used_20_called_anchor: [u8; 4], // "RSMB" o similar — no validamos, es mantenido por Windows
    _smbios_minor_version: u8,
    _smbios_major_version: u8,
    _dmi_revision: u8,
    _reserved: u8,
    table_length: u32, // Longitud de la tabla SMBIOS que sigue
}

const RSMB_HEADER_SIZE: usize = 8;

/// Parsea el buffer raw de SMBIOS y extrae las tablas relevantes.
pub fn parse_smbios(raw: &[u8]) -> Result<SmbiosParsed, SmbiosError> {
    if raw.len() < RSMB_HEADER_SIZE {
        return Err(SmbiosError::BufferTooSmall);
    }

    // Los bytes 4-7 contienen la longitud de la tabla que sigue al header de 8 bytes.
    let table_length = u32::from_le_bytes([raw[4], raw[5], raw[6], raw[7]]) as usize;
    let table_data = raw.get(RSMB_HEADER_SIZE..).unwrap_or(&[]);

    if table_data.len() < table_length {
        return Err(SmbiosError::BufferTooSmall);
    }

    let table_data = &table_data[..table_length];
    let mut parsed = SmbiosParsed::default();
    let mut memory_modules: Vec<MemoryModule> = Vec::new();
    let mut has_memory_table = false;

    let mut offset = 0usize;

    while offset < table_data.len() {
        // Cada estructura SMBIOS tiene al menos: type(1) + length(1) + handle(2) = 4 bytes
        if offset + 4 > table_data.len() {
            break;
        }

        let struct_type = table_data[offset];
        let struct_length = table_data[offset + 1] as usize;

        // Validación básica de longitud
        if struct_length < 4 || offset + struct_length > table_data.len() {
            break;
        }

        let struct_data = &table_data[offset..offset + struct_length];

        // La sección de strings sigue inmediatamente después de la parte formateada,
        // hasta el marcador de fin (doble NUL '\0\0').
        let strings_start = offset + struct_length;
        let strings_end = find_strings_end(table_data, strings_start);
        let strings_section = &table_data[strings_start..strings_end];

        match struct_type {
            0 => {
                // Type 0: BIOS Information
                parsed.bios = Some(parse_bios_info(struct_data, strings_section));
            }
            1 => {
                // Type 1: System Information
                if let Some(mb) = parsed.motherboard.as_mut() {
                    let sys = parse_system_info(struct_data, strings_section);
                    mb.system_manufacturer = sys.system_manufacturer;
                    mb.system_name = sys.system_name;
                } else {
                    parsed.motherboard = Some(parse_system_info(struct_data, strings_section));
                }
            }
            2 => {
                // Type 2: Baseboard Information
                let baseboard = parse_baseboard_info(struct_data, strings_section);
                if let Some(mb) = parsed.motherboard.as_mut() {
                    mb.manufacturer = baseboard.manufacturer;
                    mb.product = baseboard.product;
                } else {
                    parsed.motherboard = Some(baseboard);
                }
            }
            17 => {
                // Type 17: Memory Device
                has_memory_table = true;
                if let Some(module) = parse_memory_device(struct_data, strings_section) {
                    memory_modules.push(module);
                }
            }
            127 => {
                // End-of-table marker
                break;
            }
            _ => {
                // Tabla desconocida: se omite sin error
            }
        }

        // Avanzar al siguiente registro: longitud formateada + sección de strings + \0\0
        // strings_end apunta al primer NUL del terminador doble.
        // Necesitamos saltar los 2 NULes.
        offset = strings_end + 2;
        if offset > table_data.len() {
            break;
        }
    }

    if has_memory_table {
        let total_mb = memory_modules
            .iter()
            .filter_map(|m| m.capacity_mb)
            .sum::<u64>();
        parsed.memory = Some(MemoryInfo {
            total_capacity_mb: total_mb,
            modules: memory_modules,
        });
    }

    Ok(parsed)
}

/// Encuentra el final de la sección de strings (doble NUL).
fn find_strings_end(data: &[u8], start: usize) -> usize {
    if start >= data.len() {
        return start;
    }
    let mut i = start;
    loop {
        if i + 1 >= data.len() {
            return data.len().saturating_sub(2);
        }
        if data[i] == 0 && data[i + 1] == 0 {
            return i;
        }
        i += 1;
    }
}

/// Extrae la string número `index` de la sección de strings SMBIOS.
/// Índice 0 = "no disponible" (None).
/// Índice 1 = primera string, etc.
fn get_smbios_string(strings_section: &[u8], index: u8) -> Option<String> {
    if index == 0 {
        return None;
    }
    let mut current_index = 1u8;
    let mut start = 0usize;
    while start < strings_section.len() {
        let end = strings_section[start..]
            .iter()
            .position(|&b| b == 0)
            .map(|p| start + p)
            .unwrap_or(strings_section.len());

        if current_index == index {
            let s = String::from_utf8_lossy(&strings_section[start..end])
                .trim()
                .to_string();
            return if s.is_empty() { None } else { Some(s) };
        }
        current_index += 1;
        start = end + 1;
        if start >= strings_section.len() {
            break;
        }
    }
    None
}

/// Parsea SMBIOS Type 0 (BIOS Information).
/// Offsets según SMBIOS spec 3.x:
/// 0x00: Type
/// 0x01: Length (mínimo 0x12 para campos básicos)
/// 0x04: Vendor string index
/// 0x05: BIOS Version string index
/// 0x08: BIOS Release Date string index
fn parse_bios_info(data: &[u8], strings: &[u8]) -> BiosInfo {
    let vendor = data
        .get(4)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    let version = data
        .get(5)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    let date_raw = data
        .get(8)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    let release_date = date_raw.map(|d| normalize_bios_date(&d));
    BiosInfo {
        vendor,
        version,
        release_date,
    }
}

/// Parsea SMBIOS Type 1 (System Information).
/// 0x04: Manufacturer string index
/// 0x05: Product Name string index
fn parse_system_info(data: &[u8], strings: &[u8]) -> MotherboardInfo {
    let system_manufacturer = data
        .get(4)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    let system_name = data
        .get(5)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    MotherboardInfo {
        manufacturer: None,
        product: None,
        system_manufacturer,
        system_name,
    }
}

/// Parsea SMBIOS Type 2 (Baseboard Information).
/// 0x04: Manufacturer string index
/// 0x05: Product string index
fn parse_baseboard_info(data: &[u8], strings: &[u8]) -> MotherboardInfo {
    let manufacturer = data
        .get(4)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    let product = data
        .get(5)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));
    MotherboardInfo {
        manufacturer,
        product,
        system_manufacturer: None,
        system_name: None,
    }
}

/// Parsea SMBIOS Type 17 (Memory Device).
/// Offsets relevantes (mínimo length = 0x1B para spec 2.3):
/// 0x0C: Total Width (u16)
/// 0x0E: Data Width (u16)
/// 0x0C: (solapado con la siguiente)
/// 0x10: Size (u16) — bits 15:14 = unidad, bits 13:0 = valor. 0x7FFF = use Extended Size.
/// 0x12: Form Factor (u8)
/// 0x14: Device Locator string index (bank label)
/// 0x17: Memory Type (u16) — a partir de offset 0x12 en spec 2.1, offset 0x12 = form factor
///
/// Offsets correctos de SMBIOS 3.x Type 17:
/// 0x04: Physical Memory Array Handle (u16)
/// 0x06: Memory Error Information Handle (u16)
/// 0x08: Total Width (u16)
/// 0x0A: Data Width (u16)
/// 0x0C: Size (u16) — 0 = not installed, 0xFFFF = unknown, bits 14 = unit (0=MB, 1=KB)
/// 0x0E: Form Factor (u8)
/// 0x0F: Device Set (u8)
/// 0x10: Device Locator string index
/// 0x11: Bank Locator string index
/// 0x12: Memory Type (u8)
/// 0x13: Type Detail (u16)
/// 0x15: Speed (u16) in MHz
/// 0x17: Manufacturer string index
fn parse_memory_device(data: &[u8], strings: &[u8]) -> Option<MemoryModule> {
    // Mínimo para leer campos básicos hasta offset 0x11
    if data.len() < 0x12 {
        return None;
    }

    // Size at offset 0x0C
    let size_raw = u16::from_le_bytes([data[0x0C], data[0x0D]]);
    let capacity_mb: Option<u64> = match size_raw {
        0 => None,      // Slot vacío
        0xFFFF => None, // Unknown
        raw => {
            if raw & 0x8000 != 0 {
                // Bit 15 set: size in KB
                Some(((raw & 0x7FFF) as u64) / 1024)
            } else {
                // Size in MB
                Some((raw & 0x7FFF) as u64)
            }
        }
    };

    let bank_label = data
        .get(0x10)
        .copied()
        .and_then(|i| get_smbios_string(strings, i));

    let memory_type = if data.len() > 0x12 {
        let type_byte = data[0x12] as u16;
        MemoryType::from_smbios_type(type_byte)
    } else {
        MemoryType::Unknown(0)
    };

    let speed_mhz = if data.len() > 0x16 {
        let speed = u16::from_le_bytes([data[0x15], data[0x16]]);
        if speed == 0 || speed == 0xFFFF {
            None
        } else {
            Some(speed as u32)
        }
    } else {
        None
    };

    let manufacturer = if data.len() > 0x17 {
        data.get(0x17)
            .copied()
            .and_then(|i| get_smbios_string(strings, i))
    } else {
        None
    };

    Some(MemoryModule {
        bank_label,
        capacity_mb,
        speed_mhz,
        memory_type,
        manufacturer,
    })
}

/// Normaliza la fecha del BIOS de formato MM/DD/YYYY a YYYY-MM-DD.
fn normalize_bios_date(raw: &str) -> String {
    let parts: Vec<&str> = raw.split('/').collect();
    if parts.len() == 3 && parts[2].len() == 4 {
        format!("{}-{:0>2}-{:0>2}", parts[2], parts[0], parts[1])
    } else {
        raw.to_string()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    // Construye un buffer SMBIOS mínimo para testing.
    // Header: 8 bytes (los primeros 4 pueden ser cualquier cosa, bytes 4-7 = table_length LE).
    fn make_test_buffer(table: &[u8]) -> Vec<u8> {
        let mut buf = vec![0u8; 8];
        let len = table.len() as u32;
        buf[4] = (len & 0xFF) as u8;
        buf[5] = ((len >> 8) & 0xFF) as u8;
        buf[6] = ((len >> 16) & 0xFF) as u8;
        buf[7] = ((len >> 24) & 0xFF) as u8;
        buf.extend_from_slice(table);
        buf
    }

    fn make_type0_struct() -> Vec<u8> {
        // Type 0, length 0x14, handle 0x0000
        // offset 4: vendor index = 1
        // offset 5: version index = 2
        // offset 8: date index = 3
        // Resto en 0
        let mut s = vec![0u8; 0x14];
        s[0] = 0; // Type 0
        s[1] = 0x14; // Length
        s[2] = 0x00; // Handle lo
        s[3] = 0x00; // Handle hi
        s[4] = 1; // Vendor = string 1
        s[5] = 2; // Version = string 2
        s[8] = 3; // Date = string 3
        // Strings: "American Megatrends\0F13\010/15/2023\0\0"
        let strings = b"American Megatrends\x00F13\x0010/15/2023\x00\x00";
        let mut buf = s;
        buf.extend_from_slice(strings);
        buf
    }

    fn make_type17_struct_ddr4() -> Vec<u8> {
        // Type 17, DDR4, 8192 MB, 3200 MHz
        let mut s = vec![0u8; 0x28];
        s[0] = 17; // Type 17
        s[1] = 0x28; // Length
        s[2] = 0x01; // Handle lo
        s[3] = 0x00; // Handle hi
        // Size: 8192 MB = 0x2000, bit 15 clear = MB
        s[0x0C] = 0x00;
        s[0x0D] = 0x20; // 0x2000 = 8192
        // Device Locator at 0x10 = string index 1
        s[0x10] = 1;
        // Memory Type at 0x12 = DDR4 = 0x1A
        s[0x12] = 0x1A;
        // Speed at 0x15-0x16 = 3200 = 0x0C80
        s[0x15] = 0x80;
        s[0x16] = 0x0C;
        // Manufacturer at 0x17 = string index 2
        s[0x17] = 2;
        // Strings: "DIMM_A1\0Samsung\0\0"
        let strings = b"DIMM_A1\x00Samsung\x00\x00";
        let mut buf = s;
        buf.extend_from_slice(strings);
        buf
    }

    fn make_type127_end() -> Vec<u8> {
        // End-of-table marker
        vec![127, 4, 0, 0, 0, 0]
    }

    #[test]
    fn test_parse_empty_buffer_fails() {
        let result = parse_smbios(&[]);
        assert!(matches!(result, Err(SmbiosError::BufferTooSmall)));
    }

    #[test]
    fn test_parse_too_small_buffer_fails() {
        let result = parse_smbios(&[0u8; 4]);
        assert!(matches!(result, Err(SmbiosError::BufferTooSmall)));
    }

    #[test]
    fn test_parse_bios_type0() {
        let mut table = make_type0_struct();
        table.extend_from_slice(&make_type127_end());
        let buf = make_test_buffer(&table);
        let parsed = parse_smbios(&buf).expect("parsing should succeed");
        let bios = parsed.bios.expect("bios should be parsed");
        assert_eq!(bios.vendor.as_deref(), Some("American Megatrends"));
        assert_eq!(bios.version.as_deref(), Some("F13"));
        // Date debe normalizarse de 10/15/2023 a 2023-10-15
        assert_eq!(bios.release_date.as_deref(), Some("2023-10-15"));
    }

    #[test]
    fn test_parse_memory_type17_ddr4() {
        let mut table = make_type17_struct_ddr4();
        table.extend_from_slice(&make_type127_end());
        let buf = make_test_buffer(&table);
        let parsed = parse_smbios(&buf).expect("parsing should succeed");
        let memory = parsed.memory.expect("memory should be parsed");
        assert_eq!(memory.total_capacity_mb, 8192);
        assert_eq!(memory.modules.len(), 1);
        let module = &memory.modules[0];
        assert_eq!(module.capacity_mb, Some(8192));
        assert_eq!(module.speed_mhz, Some(3200));
        assert_eq!(module.memory_type, MemoryType::Ddr4);
        assert_eq!(module.bank_label.as_deref(), Some("DIMM_A1"));
        assert_eq!(module.manufacturer.as_deref(), Some("Samsung"));
    }

    #[test]
    fn test_parse_empty_slot_in_type17() {
        // Size = 0 → slot vacío
        let mut s = vec![0u8; 0x20];
        s[0] = 17;
        s[1] = 0x20;
        s[0x0C] = 0; // Size = 0 (empty slot)
        s[0x0D] = 0;
        s[0x10] = 1;
        s[0x12] = 0x1A; // DDR4
        let strings = b"DIMM_B1\x00\x00";
        let mut table = s;
        table.extend_from_slice(strings);
        table.extend_from_slice(&make_type127_end());
        let buf = make_test_buffer(&table);
        let parsed = parse_smbios(&buf).expect("parsing should succeed");
        let memory = parsed.memory.expect("memory table should be present");
        assert_eq!(memory.total_capacity_mb, 0);
        assert_eq!(memory.installed_module_count(), 0);
    }

    #[test]
    fn test_parse_malformed_struct_stops_gracefully() {
        // Buffer con una estructura de longitud 0 — debería detenerse sin panic
        let mut table = vec![17u8, 0, 0, 0]; // length=0 → inválido
        table.extend_from_slice(&make_type127_end());
        let buf = make_test_buffer(&table);
        // No debe paniquear; puede devolver Ok con datos vacíos
        let result = parse_smbios(&buf);
        assert!(result.is_ok());
    }

    #[test]
    fn test_normalize_bios_date() {
        assert_eq!(normalize_bios_date("10/15/2023"), "2023-10-15");
        assert_eq!(normalize_bios_date("01/01/2020"), "2020-01-01");
        assert_eq!(normalize_bios_date("invalid"), "invalid");
    }

    #[test]
    fn test_get_smbios_string_index_zero_returns_none() {
        let strings = b"Hello\x00World\x00\x00";
        assert!(get_smbios_string(strings, 0).is_none());
    }

    #[test]
    fn test_get_smbios_string_index_one() {
        let strings = b"Hello\x00World\x00\x00";
        assert_eq!(get_smbios_string(strings, 1).as_deref(), Some("Hello"));
    }

    #[test]
    fn test_get_smbios_string_index_two() {
        let strings = b"Hello\x00World\x00\x00";
        assert_eq!(get_smbios_string(strings, 2).as_deref(), Some("World"));
    }

    #[test]
    fn test_get_smbios_string_out_of_range_returns_none() {
        let strings = b"Hello\x00\x00";
        assert!(get_smbios_string(strings, 2).is_none());
    }

    #[test]
    fn test_buffer_smaller_than_declared_length_fails() {
        // Header says table_length = 1000 but actual data is only 10 bytes
        let mut buf = vec![0u8; 8];
        buf[4] = 0xE8; // 1000 lo
        buf[5] = 0x03; // 1000 hi
        buf.extend_from_slice(&[0u8; 10]); // only 10 bytes of table
        let result = parse_smbios(&buf);
        assert!(matches!(result, Err(SmbiosError::BufferTooSmall)));
    }
}
