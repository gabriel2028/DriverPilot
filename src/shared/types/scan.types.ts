/**
 * Estados posibles del motor de escaneo de hardware.
 * Alineado con la máquina de estados de docs/ui-design-spec.md (Sección 11).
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
  devicesAuditedCount: number;
  outdatedDriversCount: number;
  devicesWithoutDriverCount: number;
  devicesWithIssuesCount: number;
  pendingReviewCount: number;
  errorMessage?: string;
}
