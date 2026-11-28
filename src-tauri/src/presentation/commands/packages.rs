use crate::application::use_cases::get_or_create_packages_dir::GetOrCreatePackagesDirUseCase;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

/// Comando Tauri para resolver y garantizar la existencia del directorio local de paquetes.
/// Recibe la solicitud desde el frontend (IPC) y delega al caso de uso correspondiente.
#[tauri::command]
pub fn get_or_create_packages_dir(app: AppHandle) -> Result<String, String> {
    let app_local_data_dir: PathBuf = app.path().app_local_data_dir().map_err(|err| {
        format!(
            "Error al resolver el directorio de datos local de la aplicación: {}",
            err
        )
    })?;

    let use_case = GetOrCreatePackagesDirUseCase::new();
    let packages_path = use_case
        .execute(app_local_data_dir)
        .map_err(|err| err.to_string())?;

    packages_path
        .to_str()
        .map(|s| s.to_string())
        .ok_or_else(|| {
            "La ruta del directorio contiene caracteres no convertibles a UTF-8".to_string()
        })
}
