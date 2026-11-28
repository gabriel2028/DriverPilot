export type NavigationSectionId =
  | "dashboard"
  | "hardware"
  | "drivers"
  | "downloads"
  | "settings";

export interface NavigationSection {
  id: NavigationSectionId;
  label: string;
  shortLabel?: string;
  description: string;
}
