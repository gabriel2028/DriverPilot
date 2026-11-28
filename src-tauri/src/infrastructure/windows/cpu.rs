//! Adaptador de CPU para Windows.
//! Utiliza CPUID para obtener el nombre y fabricante del procesador,
//! y GetLogicalProcessorInformationEx para la topología.

use crate::domain::hardware::cpu::CpuInfo;

/// Obtiene información del procesador mediante CPUID y APIs de topología de Windows.
pub fn detect_cpu() -> Result<CpuInfo, String> {
    let vendor = read_cpu_vendor();
    let brand_name = read_cpu_brand_string();
    let (physical_cores, logical_processors) = read_processor_topology();

    Ok(CpuInfo {
        vendor,
        brand_name,
        physical_cores,
        logical_processors,
    })
}

/// Lee el Vendor ID del procesador mediante CPUID leaf 0.
/// Resultado: "GenuineIntel", "AuthenticAMD", etc.
fn read_cpu_vendor() -> String {
    #[cfg(target_arch = "x86_64")]
    {
        use std::arch::x86_64::__cpuid;
        let result = __cpuid(0);
        // EBX, EDX, ECX contienen la cadena del fabricante (12 bytes)
        let ebx = result.ebx.to_le_bytes();
        let edx = result.edx.to_le_bytes();
        let ecx = result.ecx.to_le_bytes();
        let mut vendor = [0u8; 12];
        vendor[0..4].copy_from_slice(&ebx);
        vendor[4..8].copy_from_slice(&edx);
        vendor[8..12].copy_from_slice(&ecx);
        String::from_utf8_lossy(&vendor)
            .trim_end_matches('\0')
            .to_string()
    }

    #[cfg(not(target_arch = "x86_64"))]
    {
        "Unknown".to_string()
    }
}

/// Lee el Brand String completo del procesador mediante CPUID leaves 0x80000002–0x80000004.
fn read_cpu_brand_string() -> String {
    #[cfg(target_arch = "x86_64")]
    {
        use std::arch::x86_64::__cpuid;

        // Verificar que el procesador soporta extended CPUID
        let max_extended = __cpuid(0x80000000);
        if max_extended.eax < 0x80000004 {
            return "Procesador (Brand String no disponible)".to_string();
        }

        let mut brand = [0u8; 48];
        for i in 0..3u32 {
            let result = __cpuid(0x80000002 + i);
            let offset = (i as usize) * 16;
            brand[offset..offset + 4].copy_from_slice(&result.eax.to_le_bytes());
            brand[offset + 4..offset + 8].copy_from_slice(&result.ebx.to_le_bytes());
            brand[offset + 8..offset + 12].copy_from_slice(&result.ecx.to_le_bytes());
            brand[offset + 12..offset + 16].copy_from_slice(&result.edx.to_le_bytes());
        }

        let name = String::from_utf8_lossy(&brand)
            .trim_matches('\0')
            .trim()
            .to_string();

        if name.is_empty() {
            "Procesador (nombre no disponible)".to_string()
        } else {
            name
        }
    }

    #[cfg(not(target_arch = "x86_64"))]
    {
        "Procesador (arquitectura no soportada)".to_string()
    }
}

/// Obtiene la topología del procesador (núcleos físicos y lógicos).
#[cfg(target_os = "windows")]
fn read_processor_topology() -> (u32, u32) {
    use windows_sys::Win32::System::SystemInformation::{
        GetLogicalProcessorInformationEx, RelationProcessorCore,
        SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX,
    };

    let mut physical_cores: u32 = 0;

    // Obtener el tamaño necesario para el buffer
    let mut buffer_size: u32 = 0;
    unsafe {
        GetLogicalProcessorInformationEx(
            RelationProcessorCore,
            std::ptr::null_mut(),
            &mut buffer_size,
        );
    }

    if buffer_size == 0 {
        // Fallback: usar número de procesadores del sistema
        return fallback_processor_count();
    }

    let mut buffer: Vec<u8> = vec![0u8; buffer_size as usize];
    let ok = unsafe {
        GetLogicalProcessorInformationEx(
            RelationProcessorCore,
            buffer.as_mut_ptr() as *mut SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX,
            &mut buffer_size,
        )
    };

    if ok == 0 {
        return fallback_processor_count();
    }

    // Iterar por las estructuras para contar núcleos físicos
    let mut offset = 0usize;
    while offset + std::mem::size_of::<SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX>()
        <= buffer_size as usize
    {
        let info = unsafe {
            &*(buffer.as_ptr().add(offset) as *const SYSTEM_LOGICAL_PROCESSOR_INFORMATION_EX)
        };
        // RelationProcessorCore = 0
        if info.Relationship == 0 {
            physical_cores += 1;
        }
        let size = info.Size as usize;
        if size == 0 {
            break;
        }
        offset += size;
    }

    if physical_cores == 0 {
        return fallback_processor_count();
    }

    // Lógicos totales
    let logical = get_logical_processor_count();

    (physical_cores, logical.max(physical_cores))
}

#[cfg(target_os = "windows")]
unsafe extern "system" {
    fn GetActiveProcessorCount(GroupNumber: u16) -> u32;
}

#[cfg(target_os = "windows")]
fn get_logical_processor_count() -> u32 {
    const ALL_PROCESSOR_GROUPS: u16 = 0xFFFF;
    let count = unsafe { GetActiveProcessorCount(ALL_PROCESSOR_GROUPS) };
    if count == 0 {
        std::thread::available_parallelism()
            .map(|n| n.get() as u32)
            .unwrap_or(1)
    } else {
        count
    }
}

#[cfg(target_os = "windows")]
fn fallback_processor_count() -> (u32, u32) {
    let logical = get_logical_processor_count();
    (logical, logical)
}

#[cfg(not(target_os = "windows"))]
fn read_processor_topology() -> (u32, u32) {
    // En plataformas no-Windows, usar el número de CPUs del sistema
    let logical = std::thread::available_parallelism()
        .map(|n| n.get() as u32)
        .unwrap_or(1);
    (logical, logical)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cpu_vendor_not_empty() {
        let vendor = read_cpu_vendor();
        // En x86_64, siempre debe tener un vendor string.
        // En otras arqs puede ser "Unknown".
        assert!(!vendor.is_empty());
    }

    #[test]
    fn test_cpu_brand_string_not_empty() {
        let brand = read_cpu_brand_string();
        assert!(!brand.is_empty());
    }

    #[cfg(target_arch = "x86_64")]
    #[test]
    fn test_cpu_vendor_is_valid_ascii() {
        let vendor = read_cpu_vendor();
        assert!(vendor.is_ascii(), "Vendor debe ser ASCII: {}", vendor);
        assert!(vendor.len() <= 12, "Vendor no puede exceder 12 chars");
    }

    #[cfg(target_arch = "x86_64")]
    #[test]
    fn test_cpu_brand_string_format() {
        let brand = read_cpu_brand_string();
        // No debe contener solo NULs ni estar completamente en blanco
        let trimmed = brand.trim();
        assert!(!trimmed.is_empty(), "Brand string no debe estar vacío");
    }

    #[test]
    fn test_detect_cpu_returns_valid_data() {
        // Este test solo valida la estructura, no valores específicos de hardware.
        let cpu = detect_cpu().expect("detect_cpu should not fail");
        assert!(!cpu.vendor.is_empty());
        assert!(!cpu.brand_name.is_empty());
        assert!(cpu.physical_cores >= 1);
        assert!(cpu.logical_processors >= cpu.physical_cores);
    }
}
