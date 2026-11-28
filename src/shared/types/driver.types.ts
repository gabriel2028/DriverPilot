export type DriverStatus =
  | "ok"
  | "outdated"
  | "missing"
  | "error"
  | "pending";

export type DigitalSignatureStatus =
  | "whql"
  | "vendor"
  | "unsigned";

export interface DriverItem {
  id: string;
  deviceName: string;
  category: string;
  manufacturer: string;
  installedVersion: string;
  installedDate: string;
  provider: string;
  signature: DigitalSignatureStatus;
  status: DriverStatus;
  hardwareId?: string;
  deviceInstancePath?: string;
}
