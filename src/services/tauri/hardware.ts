import { invoke } from "@tauri-apps/api/core";
import { HardwareDevice, HardwareScanResult } from "../../shared/types/hardware.types";

/**
 * Cliente de servicios Tauri para operaciones de hardware.
 * Ejecuta la detección real de hardware en Windows vía SetupAPI, Configuration Manager,
 * CPUID y SMBIOS. No utiliza Windows Update ni modifica configuraciones.
 */
export async function scanHardware(): Promise<HardwareScanResult> {
  return await invoke<HardwareScanResult>("scan_hardware");
}

export async function scanHardwareDevices(): Promise<HardwareDevice[]> {
  const result = await scanHardware();
  return result.devices;
}
