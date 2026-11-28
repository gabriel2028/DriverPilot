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
  statusDescription: string;
  hasDriver: boolean;
  driverVersion?: string;
  driverDate?: string;
  driverProvider?: string;
  isVerifiedBySystem: boolean;
  location?: string;
  errorCode?: number;
}
