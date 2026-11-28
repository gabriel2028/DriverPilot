use crate::domain::errors::DomainError;
use std::fs;
use std::path::{Path, PathBuf};

/// Nombre estándar del subdirectorio de almacenamiento local de paquetes de controladores.
pub const PACKAGES_DIR_NAME: &str = "Packages";

/// Caso de uso: Resolver y garantizar la existencia del directorio local de paquetes.
///
/// Principios aplicados:
/// - Soberanía del usuario y menor privilegio: opera en el directorio local del usuario sin requerir elevación UAC.
/// - Verificación de seguridad: comprueba si la ruta existe y que corresponda a un directorio.
/// - Creación segura: si no existe, crea la estructura de carpetas requerida.
pub struct GetOrCreatePackagesDirUseCase;

impl GetOrCreatePackagesDirUseCase {
    pub fn new() -> Self {
        Self
    }

    pub fn execute(&self, base_dir: impl AsRef<Path>) -> Result<PathBuf, DomainError> {
        let packages_dir = base_dir.as_ref().join(PACKAGES_DIR_NAME);

        if packages_dir.exists() {
            if !packages_dir.is_dir() {
                return Err(DomainError::ValidationError(format!(
                    "La ruta '{}' existe pero no es un directorio válido",
                    packages_dir.display()
                )));
            }
        } else {
            fs::create_dir_all(&packages_dir).map_err(|err| match err.kind() {
                std::io::ErrorKind::PermissionDenied => DomainError::IoError(format!(
                    "Acceso denegado al intentar crear el directorio '{}'. Verifique los permisos del usuario.",
                    packages_dir.display()
                )),
                _ => DomainError::IoError(format!(
                    "Error de E/S al crear el directorio '{}': {}",
                    packages_dir.display(),
                    err
                )),
            })?;
        }

        Ok(packages_dir)
    }
}

impl Default for GetOrCreatePackagesDirUseCase {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_creates_packages_directory_when_missing() {
        let temp_base = std::env::temp_dir().join("driverpilot_test_missing");
        let _ = fs::remove_dir_all(&temp_base);

        let use_case = GetOrCreatePackagesDirUseCase::new();
        let result = use_case.execute(&temp_base);

        assert!(result.is_ok());
        let packages_dir = result.unwrap();
        assert!(packages_dir.exists());
        assert!(packages_dir.is_dir());
        assert_eq!(packages_dir.file_name().unwrap(), PACKAGES_DIR_NAME);

        let _ = fs::remove_dir_all(&temp_base);
    }

    #[test]
    fn test_returns_existing_directory_without_error() {
        let temp_base = std::env::temp_dir().join("driverpilot_test_existing");
        let packages_dir = temp_base.join(PACKAGES_DIR_NAME);
        fs::create_dir_all(&packages_dir).unwrap();

        let use_case = GetOrCreatePackagesDirUseCase::new();
        let result = use_case.execute(&temp_base);

        assert!(result.is_ok());
        assert_eq!(result.unwrap(), packages_dir);

        let _ = fs::remove_dir_all(&temp_base);
    }
}
