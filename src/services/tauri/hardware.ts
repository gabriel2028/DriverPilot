import { HardwareDevice } from "../../shared/types/hardware.types";

/**
 * Cliente de servicios Tauri para operaciones de hardware.
 * Conectará con el comando 'scan_hardware' en el backend Rust cuando sea registrado en lib.rs.
 */
export async function scanHardwareDevices(): Promise<HardwareDevice[]> {
  // Nota de arquitectura: La invocación directa a invoke("scan_hardware")
  // se habilitará cuando presentation::commands::hardware esté registrado en lib.rs.
  console.info("[DriverPilot] scanHardwareDevices: Comando nativo en preparación.");
  return [];
}
