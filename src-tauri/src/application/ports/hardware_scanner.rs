use crate::domain::hardware::scan_result::HardwareScanResult;

/// Puerto de la capa Application para la detección de hardware.
/// Define el contrato que los adaptadores de Infrastructure deben implementar.
/// Esta interfaz es la única dependencia de Windows que el caso de uso conoce.
pub trait HardwareScanner: Send + Sync {
    /// Ejecuta la detección completa de hardware y devuelve un resultado agregado.
    /// Si alguna fuente falla, el error debe quedar en `partial_errors`
    /// y las demás fuentes deben continuar.
    fn scan(&self) -> HardwareScanResult;
}
