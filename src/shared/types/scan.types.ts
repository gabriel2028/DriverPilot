import {
  HardwareDevice,
  CpuInfo,
  MemoryInfo,
  MotherboardInfo,
  BiosInfo,
  PartialError,
} from "./hardware.types";

/**
 * Estados posibles del motor de escaneo de hardware.
 */
export type ScanStatus =
  | "idle"
  | "scanning"
  | "cancelling"
  | "completed"
  | "partial"
  | "error";

export interface ScanState {
  status: ScanStatus;
  stepMessage?: string;
  lastScanDate: Date | null;
  /** Dispositivos funcionando correctamente (sin problemas PnP). */
  devicesOkCount: number;
  /** Total de dispositivos detectados (excluye pseudo-nodos del sistema). */
  devicesAuditedCount: number;
  outdatedDriversCount: number;
  devicesWithoutDriverCount: number;
  /** Total de dispositivos con problemas PnP activos (código 10, 22, 43 u otros). */
  devicesWithProblemsCount: number;
  /** Total de dispositivos con incidencias (sin driver + problemas operativos). */
  devicesWithIssuesCount: number;
  /** Métrica complementaria: dispositivos que requieren atención manual. */
  pendingReviewCount: number;
  errorMessage?: string;
  devices: HardwareDevice[];
  cpu: CpuInfo | null;
  memory: MemoryInfo | null;
  motherboard: MotherboardInfo | null;
  bios: BiosInfo | null;
  partialErrors: PartialError[];
}
