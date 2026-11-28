use crate::{
    application::use_cases::scan_hardware::ScanHardwareUseCase,
    infrastructure::windows::WindowsHardwareScanner,
    presentation::dto::hardware_dto::HardwareScanResultDto,
};

/// Comando Tauri para ejecutar la detección y análisis real del hardware de Windows.
/// No realiza ninguna llamada a Windows Update.
/// Delega la ejecución a `ScanHardwareUseCase` en un hilo de trabajo dedicado
/// para garantizar que la interfaz de usuario se mantenga completamente reactiva.
#[tauri::command]
pub async fn scan_hardware() -> Result<HardwareScanResultDto, String> {
    tauri::async_runtime::spawn_blocking(|| {
        let scanner = WindowsHardwareScanner::new();
        let use_case = ScanHardwareUseCase::new(scanner);
        let result = use_case.execute();
        HardwareScanResultDto::from(result)
    })
    .await
    .map_err(|e| format!("Fallo en la ejecución del escaneo de hardware: {}", e))
}
