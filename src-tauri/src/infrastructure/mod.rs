//! Capa Infrastructure.
//! Contiene adaptadores técnicos para comunicarse con el sistema operativo
//! y servicios externos.

pub mod windows;
pub use windows::WindowsHardwareScanner;
