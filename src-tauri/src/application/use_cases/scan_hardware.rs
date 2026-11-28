use crate::{
    application::ports::HardwareScanner, domain::hardware::scan_result::HardwareScanResult,
};

/// Caso de uso: Escanear hardware del sistema.
///
/// Orquesta la detección de hardware delegando a los adaptadores de infraestructura
/// a través del puerto `HardwareScanner`. No contiene lógica específica de Windows.
pub struct ScanHardwareUseCase<S: HardwareScanner> {
    scanner: S,
}

impl<S: HardwareScanner> ScanHardwareUseCase<S> {
    pub fn new(scanner: S) -> Self {
        Self { scanner }
    }

    /// Ejecuta la detección y devuelve un resultado parcial o completo.
    /// Nunca devuelve un error fatal; los errores se acumulan en `partial_errors`.
    pub fn execute(&self) -> HardwareScanResult {
        self.scanner.scan()
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::domain::hardware::scan_result::{HardwareScanResult, PartialError};

    struct MockScanner {
        result: HardwareScanResult,
    }

    impl HardwareScanner for MockScanner {
        fn scan(&self) -> HardwareScanResult {
            self.result.clone()
        }
    }

    #[test]
    fn test_use_case_delegates_to_scanner() {
        let mock = MockScanner {
            result: HardwareScanResult {
                scan_timestamp: "2026-01-01T00:00:00Z".to_string(),
                devices: vec![],
                cpu: None,
                memory: None,
                motherboard: None,
                bios: None,
                partial_errors: vec![],
            },
        };
        let use_case = ScanHardwareUseCase::new(mock);
        let result = use_case.execute();
        assert_eq!(result.scan_timestamp, "2026-01-01T00:00:00Z");
        assert!(result.devices.is_empty());
    }

    #[test]
    fn test_use_case_propagates_partial_errors() {
        let mock = MockScanner {
            result: HardwareScanResult {
                scan_timestamp: "2026-01-01T00:00:00Z".to_string(),
                devices: vec![],
                cpu: None,
                memory: None,
                motherboard: None,
                bios: None,
                partial_errors: vec![PartialError {
                    source: "pnp".to_string(),
                    message: "SetupDiGetClassDevsW returned INVALID_HANDLE_VALUE".to_string(),
                }],
            },
        };
        let use_case = ScanHardwareUseCase::new(mock);
        let result = use_case.execute();
        assert_eq!(result.partial_errors.len(), 1);
        assert_eq!(result.partial_errors[0].source, "pnp");
    }
}
