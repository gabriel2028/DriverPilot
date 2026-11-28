/// Tipo de memoria RAM según SMBIOS Type 17.
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub enum MemoryType {
    Ddr4,
    Ddr5,
    Ddr3,
    Ddr2,
    Lpddr4,
    Lpddr5,
    Unknown(u16),
}

impl MemoryType {
    /// Construye el tipo desde el valor numérico de SMBIOS Type 17 offset 0x12.
    pub fn from_smbios_type(value: u16) -> Self {
        match value {
            0x1A => MemoryType::Ddr4,
            0x22 => MemoryType::Ddr5,
            0x18 => MemoryType::Ddr3,
            0x13 => MemoryType::Ddr2,
            0x1B => MemoryType::Lpddr4,
            0x23 => MemoryType::Lpddr5,
            other => MemoryType::Unknown(other),
        }
    }

    pub fn as_str(&self) -> &'static str {
        match self {
            MemoryType::Ddr4 => "DDR4",
            MemoryType::Ddr5 => "DDR5",
            MemoryType::Ddr3 => "DDR3",
            MemoryType::Ddr2 => "DDR2",
            MemoryType::Lpddr4 => "LPDDR4",
            MemoryType::Lpddr5 => "LPDDR5",
            MemoryType::Unknown(_) => "Desconocido",
        }
    }
}

/// Información de un módulo de memoria individual (slot DIMM).
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MemoryModule {
    /// Nombre del slot/banco de memoria.
    pub bank_label: Option<String>,

    /// Capacidad en megabytes. None si el slot está vacío o no disponible.
    pub capacity_mb: Option<u64>,

    /// Velocidad configurada en MHz. None si no disponible.
    pub speed_mhz: Option<u32>,

    /// Tipo de memoria.
    pub memory_type: MemoryType,

    /// Fabricante del módulo. None si no disponible.
    pub manufacturer: Option<String>,
}

/// Información agregada de la memoria RAM del sistema.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MemoryInfo {
    /// Capacidad total en megabytes.
    pub total_capacity_mb: u64,

    /// Lista de módulos detectados (incluye slots vacíos con capacity_mb = None).
    pub modules: Vec<MemoryModule>,
}

impl MemoryInfo {
    /// Número de módulos con memoria instalada.
    pub fn installed_module_count(&self) -> usize {
        self.modules
            .iter()
            .filter(|m| m.capacity_mb.is_some())
            .count()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_memory_type_from_smbios() {
        assert_eq!(MemoryType::from_smbios_type(0x1A), MemoryType::Ddr4);
        assert_eq!(MemoryType::from_smbios_type(0x22), MemoryType::Ddr5);
        assert_eq!(MemoryType::from_smbios_type(0x18), MemoryType::Ddr3);
        assert_eq!(
            MemoryType::from_smbios_type(0xFF),
            MemoryType::Unknown(0xFF)
        );
    }

    #[test]
    fn test_memory_type_as_str() {
        assert_eq!(MemoryType::Ddr4.as_str(), "DDR4");
        assert_eq!(MemoryType::Ddr5.as_str(), "DDR5");
        assert_eq!(MemoryType::Unknown(0x99).as_str(), "Desconocido");
    }

    #[test]
    fn test_memory_info_installed_count() {
        let info = MemoryInfo {
            total_capacity_mb: 16384,
            modules: vec![
                MemoryModule {
                    bank_label: Some("DIMM0".to_string()),
                    capacity_mb: Some(8192),
                    speed_mhz: Some(3200),
                    memory_type: MemoryType::Ddr4,
                    manufacturer: None,
                },
                MemoryModule {
                    bank_label: Some("DIMM1".to_string()),
                    capacity_mb: Some(8192),
                    speed_mhz: Some(3200),
                    memory_type: MemoryType::Ddr4,
                    manufacturer: None,
                },
                MemoryModule {
                    bank_label: Some("DIMM2".to_string()),
                    capacity_mb: None, // Slot vacío
                    speed_mhz: None,
                    memory_type: MemoryType::Unknown(0),
                    manufacturer: None,
                },
            ],
        };
        assert_eq!(info.installed_module_count(), 2);
    }
}
