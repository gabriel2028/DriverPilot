/// Información de la placa base obtenida de SMBIOS Type 2.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct MotherboardInfo {
    /// Fabricante de la placa base.
    pub manufacturer: Option<String>,

    /// Modelo / producto de la placa base.
    pub product: Option<String>,

    /// Fabricante del sistema (Type 1).
    pub system_manufacturer: Option<String>,

    /// Nombre del sistema (Type 1).
    pub system_name: Option<String>,
}

/// Información del BIOS obtenida de SMBIOS Type 0.
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct BiosInfo {
    /// Fabricante del BIOS.
    pub vendor: Option<String>,

    /// Versión del BIOS.
    pub version: Option<String>,

    /// Fecha de lanzamiento del BIOS (MM/DD/YYYY según SMBIOS, se normaliza a YYYY-MM-DD).
    pub release_date: Option<String>,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_motherboard_info_all_none() {
        let mb = MotherboardInfo {
            manufacturer: None,
            product: None,
            system_manufacturer: None,
            system_name: None,
        };
        assert!(mb.manufacturer.is_none());
        assert!(mb.product.is_none());
    }

    #[test]
    fn test_bios_info_serializable() {
        let bios = BiosInfo {
            vendor: Some("American Megatrends Inc.".to_string()),
            version: Some("F13a".to_string()),
            release_date: Some("2023-10-15".to_string()),
        };
        let serialized = serde_json::to_string(&bios).expect("serialization failed");
        assert!(serialized.contains("American Megatrends"));
        assert!(serialized.contains("release_date"));
    }
}
