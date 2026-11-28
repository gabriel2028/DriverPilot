/// Caso de uso: Saludar al usuario.
/// Orquesta la lógica del saludo de forma independiente a la interfaz externa (Tauri)
/// y a detalles de infraestructura.
pub struct GreetUserUseCase;

impl GreetUserUseCase {
    pub fn new() -> Self {
        Self
    }

    pub fn execute(&self, name: &str) -> String {
        format!("Hello, {}! You've been greeted from Rust!", name)
    }
}

impl Default for GreetUserUseCase {
    fn default() -> Self {
        Self::new()
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn test_greet_user_returns_expected_message() {
        let use_case = GreetUserUseCase::new();
        let result = use_case.execute("World");
        assert_eq!(result, "Hello, World! You've been greeted from Rust!");
    }
}
