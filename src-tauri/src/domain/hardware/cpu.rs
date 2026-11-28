/// Información del procesador obtenida mediante CPUID y APIs de topología de Windows.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct CpuInfo {
    /// Fabricante del procesador (ej. "GenuineIntel", "AuthenticAMD").
    pub vendor: String,

    /// Nombre comercial completo del procesador (Brand String de CPUID).
    pub brand_name: String,

    /// Número de núcleos físicos.
    pub physical_cores: u32,

    /// Número de procesadores lógicos (hilos).
    pub logical_processors: u32,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_cpu_info_serializable() {
        let cpu = CpuInfo {
            vendor: "GenuineIntel".to_string(),
            brand_name: "Intel(R) Core(TM) i7-10700K CPU @ 3.80GHz".to_string(),
            physical_cores: 8,
            logical_processors: 16,
        };
        let serialized = serde_json::to_string(&cpu).expect("serialization failed");
        assert!(serialized.contains("GenuineIntel"));
        assert!(serialized.contains("physical_cores"));
    }
}
