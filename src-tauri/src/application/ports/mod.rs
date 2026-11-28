//! Puertos de la capa Application.
//! Define los contratos e interfaces (traits) que los adaptadores
//! de la capa Infrastructure deben satisfacer para proveer servicios
//! externos (ej. escaneo de hardware, acceso a APIs nativas de Windows,
//! consulta de catálogo de drivers).

pub mod hardware_scanner;
pub use hardware_scanner::HardwareScanner;
