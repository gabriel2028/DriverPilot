import { DriverItem } from "../../shared/types/driver.types";

/**
 * Cliente de servicios Tauri para operaciones de controladores.
 * Conectará con el comando 'get_installed_drivers' en el backend Rust cuando sea registrado en lib.rs.
 */
export async function getInstalledDrivers(): Promise<DriverItem[]> {
  // Nota de arquitectura: La invocación directa a invoke("get_installed_drivers")
  // se habilitará cuando presentation::commands::drivers esté registrado en lib.rs.
  console.info("[DriverPilot] getInstalledDrivers: Comando nativo en preparación.");
  return [];
}
