export type HardwareCategory =
  | "all"
  | "processor"
  | "motherboard"
  | "gpu"
  | "memory"
  | "storage"
  | "network"
  | "audio"
  | "usb"
  | "other";

export type DeviceType = "all" | "physical" | "virtual" | "software" | "unknown";

/**
 * Estado PnP del dispositivo tal como lo reporta Windows Configuration Manager.
 * Corresponde directamente a los códigos CM_PROB_* de SetupAPI.
 */
export type PnpStatus =
  | "ok"
  | "not_configured"       // code 1  — Sin controlador asignado
  | "driver_failed_start"  // code 10 — El controlador no pudo iniciarse
  | "disabled"             // code 22 — Deshabilitado manualmente
  | "driver_not_installed" // code 28 — Controlador no instalado
  | "failed_post_start"    // code 43 — Fallo posterior al inicio
  | "unknown_problem";     // código desconocido

/** Descripciones humanas de cada estado PnP, basadas en el código real de Windows. */
export const PNP_STATUS_LABELS: Record<PnpStatus, string> = {
  ok: "Funcionando correctamente",
  not_configured: "Sin controlador asignado (Código 1)",
  driver_failed_start: "El controlador no pudo iniciarse (Código 10)",
  disabled: "Deshabilitado (Código 22)",
  driver_not_installed: "Controlador no instalado (Código 28)",
  failed_post_start: "Fallo posterior al inicio (Código 43)",
  unknown_problem: "Problema desconocido",
};

export interface HardwareDevice {
  id: string;
  name: string;
  category: HardwareCategory;
  deviceType: DeviceType;
  manufacturer: string;
  model?: string;
  deviceInstanceId: string;
  hardwareIds: string[];
  compatibleIds: string[];
  /** Descripción localizada del estado PnP (viene del backend). */
  statusDescription: string;
  /** Clave de estado PnP normalizada (ej. "ok", "disabled"). */
  pnpStatus: PnpStatus;
  /** True si el dispositivo tiene controlador asignado según estado PnP. */
  hasDriver: boolean;
  driverVersion?: string;
  driverDate?: string;
  driverProvider?: string;
  /** True únicamente cuando el estado es Ok (sin problemas). */
  isVerifiedBySystem: boolean;
  location?: string;
  /** Código de problema CM_PROB_* real obtenido de Windows. Undefined si está Ok. */
  errorCode?: number;
}

export interface CpuInfo {
  vendor: string;
  brandName: string;
  physicalCores: number;
  logicalProcessors: number;
}

export interface MemoryModule {
  bankLabel?: string;
  capacityMb?: number;
  speedMhz?: number;
  memoryType: string;
  manufacturer?: string;
}

export interface MemoryInfo {
  totalCapacityMb: number;
  modules: MemoryModule[];
  installedModuleCount: number;
}

export interface MotherboardInfo {
  manufacturer?: string;
  product?: string;
  systemManufacturer?: string;
  systemName?: string;
}

export interface BiosInfo {
  vendor?: string;
  version?: string;
  releaseDate?: string;
}

export interface PartialError {
  source: string;
  message: string;
}

export interface HardwareScanResult {
  scanTimestamp: string;
  devices: HardwareDevice[];
  cpu: CpuInfo | null;
  memory: MemoryInfo | null;
  motherboard: MotherboardInfo | null;
  bios: BiosInfo | null;
  partialErrors: PartialError[];
  totalDevicesCount: number;
  devicesOkCount: number;
  devicesWithIssuesCount: number;
  devicesWithoutDriverCount: number;
  devicesWithProblemsCount: number;
}
