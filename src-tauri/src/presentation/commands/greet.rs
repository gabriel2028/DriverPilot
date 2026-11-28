use crate::application::use_cases::greet_user::GreetUserUseCase;

/// Comando Tauri para saludar.
/// Recibe la solicitud desde el frontend (IPC) y delega
/// la operación al caso de uso correspondiente en Application.
#[tauri::command]
pub fn greet(name: &str) -> String {
    let use_case = GreetUserUseCase::new();
    use_case.execute(name)
}
