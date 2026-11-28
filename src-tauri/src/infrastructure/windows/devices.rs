//! Clasificador conservador de dispositivos PnP.
//! Usa múltiples señales para clasificar sin descartar dispositivos.

use crate::domain::hardware::device::{DeviceCategory, DeviceClassification};

/// Señales conocidas de virtualización en Hardware IDs y nombres de fabricante.
const VIRTUAL_VENDOR_HINTS: &[&str] = &[
    "vmware",
    "virtualbox",
    "vbox",
    "hyper-v",
    "microsoft virtual",
    "virtual machine",
    "xen",
    "parallels",
    "qemu",
    "bochs",
];

/// Clases PnP que corresponden a dispositivos de software (no hardware físico).
const SOFTWARE_CLASSES: &[&str] = &[
    "softwaredevice",
    "softwarecomponent",
    "printqueue",
    "volume",
];

/// Clases PnP que definitivamente corresponden a hardware físico.
const PHYSICAL_CLASSES: &[&str] = &[
    "display",
    "diskdrive",
    "cdrom",
    "fdc",
    "hdc",
    "keyboard",
    "mouse",
    "net",
    "ports",
    "printerdriverclass",
    "scsiadapter",
    "tapedrive",
    "usb",
    "usbdevice",
    "battery",
    "camera",
    "biometric",
    "monitor",
    "media",
    "audio",
    "audioendpoint",
    "processor",
    "pcmcia",
    "bluetooth",
    "infrared",
    "1394",
    "multifunction",
    "multiportserial",
    "smartcardreader",
    "sensor",
    "hidclass",
];

/// Prefijos de Hardware ID que indican hardware físico real.
const PHYSICAL_ID_PREFIXES: &[&str] = &[
    "pci\\",
    "usb\\",
    "acpi\\",
    "storage\\",
    "ide\\",
    "nvme\\",
    "scsi\\",
    "1394\\",
    "sd\\",
    "hid\\",
];

/// Clasifica un dispositivo de forma conservadora usando múltiples señales.
///
/// # Regla fundamental
/// Si no hay evidencia suficiente para clasificar con certeza, se usa `Unknown`.
/// Un dispositivo nunca se descarta por no poder clasificarse.
pub fn classify_device(
    pnp_class: &str,
    manufacturer: &str,
    hardware_ids: &[String],
) -> DeviceClassification {
    let class_lower = pnp_class.to_lowercase();
    let manufacturer_lower = manufacturer.to_lowercase();

    // 1. Verificar si es una clase de software explícita.
    for sw_class in SOFTWARE_CLASSES {
        if class_lower.contains(sw_class) {
            return DeviceClassification::Software;
        }
    }

    // 2. Verificar señales de virtualización en fabricante y Hardware IDs.
    // Requiere múltiples señales coincidentes para evitar falsos positivos.
    let vendor_is_virtual = VIRTUAL_VENDOR_HINTS
        .iter()
        .any(|hint| manufacturer_lower.contains(hint));
    let id_has_virtual_hint = hardware_ids.iter().any(|id| {
        let id_lower = id.to_lowercase();
        VIRTUAL_VENDOR_HINTS
            .iter()
            .any(|hint| id_lower.contains(hint))
    });

    if vendor_is_virtual && id_has_virtual_hint {
        return DeviceClassification::Virtual;
    }

    // 3. Verificar si el Hardware ID tiene un prefijo de bus físico conocido.
    let has_physical_id = hardware_ids.iter().any(|id| {
        let id_lower = id.to_lowercase();
        PHYSICAL_ID_PREFIXES
            .iter()
            .any(|prefix| id_lower.starts_with(prefix))
    });

    if has_physical_id {
        return DeviceClassification::Physical;
    }

    // 4. Verificar clase PnP física conocida.
    let is_physical_class = PHYSICAL_CLASSES.iter().any(|c| class_lower.contains(c));
    if is_physical_class {
        return DeviceClassification::Physical;
    }

    // 5. No hay suficiente evidencia para clasificar con certeza.
    DeviceClassification::Unknown
}

/// Deriva la categoría funcional combinando la clase PnP y los Hardware IDs.
pub fn derive_category(pnp_class: &str, hardware_ids: &[String]) -> DeviceCategory {
    let category = DeviceCategory::from_class_name(pnp_class);

    // Si la clase genérica devuelve Other, intentar inferir por Hardware IDs.
    if matches!(category, DeviceCategory::Other) {
        for id in hardware_ids {
            let id_lower = id.to_lowercase();
            if id_lower.starts_with("nvme\\") || id_lower.contains("nvme") {
                return DeviceCategory::Storage;
            }
            if id_lower.starts_with("pci\\ven_") {
                // Puede ser GPU, NIC, etc. — sin más info, Other sigue siendo correcto.
            }
        }
    }

    category
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_physical_by_pci_prefix() {
        let hw_ids = vec!["PCI\\VEN_8086&DEV_1234".to_string()];
        let result = classify_device("Display", "Intel", &hw_ids);
        assert_eq!(result, DeviceClassification::Physical);
    }

    #[test]
    fn test_physical_by_usb_prefix() {
        let hw_ids = vec!["USB\\VID_045E&PID_0001".to_string()];
        let result = classify_device("HIDClass", "Microsoft", &hw_ids);
        assert_eq!(result, DeviceClassification::Physical);
    }

    #[test]
    fn test_virtual_requires_multiple_signals() {
        // Solo fabricante virtual sin ID virtual → Unknown (no Physical porque no hay prefijo de bus)
        let hw_ids = vec!["ROOT\\SOMETHING".to_string()];
        let result = classify_device("System", "VMware", &hw_ids);
        // No tiene señal en hardware_ids → no es Virtual
        assert_ne!(result, DeviceClassification::Virtual);
    }

    #[test]
    fn test_virtual_with_both_signals() {
        let hw_ids = vec![
            "PCI\\VEN_15AD&DEV_0770".to_string(),
            "vmware_something".to_string(),
        ];
        let result = classify_device("Display", "VMware SVGA", &hw_ids);
        assert_eq!(result, DeviceClassification::Virtual);
    }

    #[test]
    fn test_software_class() {
        let hw_ids = vec![];
        let result = classify_device("SoftwareDevice", "", &hw_ids);
        assert_eq!(result, DeviceClassification::Software);
    }

    #[test]
    fn test_unknown_when_no_signals() {
        // Nombre con "Virtual" en el texto pero sin señales concretas → Unknown
        let hw_ids = vec![];
        let result = classify_device("System", "Some Generic Corp", &hw_ids);
        assert_eq!(result, DeviceClassification::Unknown);
    }

    #[test]
    fn test_physical_class_without_pci_id() {
        let hw_ids = vec![];
        let result = classify_device("Net", "Realtek", &hw_ids);
        assert_eq!(result, DeviceClassification::Physical);
    }

    #[test]
    fn test_category_from_display_class() {
        let hw_ids = vec!["PCI\\VEN_10DE".to_string()];
        let cat = derive_category("Display", &hw_ids);
        assert_eq!(cat, DeviceCategory::Gpu);
    }

    #[test]
    fn test_category_from_net_class() {
        let cat = derive_category("Net", &[]);
        assert_eq!(cat, DeviceCategory::Network);
    }

    #[test]
    fn test_category_nvme_via_id() {
        let hw_ids = vec!["NVMe\\VEN_144D&DEV_A808".to_string()];
        let cat = derive_category("Unknown", &hw_ids);
        assert_eq!(cat, DeviceCategory::Storage);
    }
}
