use std::fmt;

/// Errores base del dominio de DriverPilot.
/// Representan situaciones anómalas o violaciones de reglas de negocio
/// independientes de la infraestructura técnica y del framework Tauri.
#[derive(Debug, Clone, PartialEq, Eq)]
pub enum DomainError {
    /// Error de validación de datos del dominio
    ValidationError(String),
    /// Error interno u operacional dentro del dominio
    InternalError(String),
    /// Error de entrada/salida del sistema de archivos
    IoError(String),
}

impl fmt::Display for DomainError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            DomainError::ValidationError(msg) => write!(f, "Validation error: {}", msg),
            DomainError::InternalError(msg) => write!(f, "Internal error: {}", msg),
            DomainError::IoError(msg) => write!(f, "I/O error: {}", msg),
        }
    }
}

impl std::error::Error for DomainError {}
