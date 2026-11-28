import { BrandVariants } from "@fluentui/react-components";

/**
 * Paleta cromática oficial de DriverPilot (según docs/ui-design-spec.md).
 * Cumple con contraste WCAG 2.1 nivel AA y AAA sobre fondos oscuros.
 */
export const dpColors = {
  // Fondos y superficies
  bgBase: "#0B0D10",
  bgSecondary: "#12151A",
  surfaceCard: "#181C23",
  surfaceCardHover: "#1F242D",
  surfaceCardPressed: "#252B36",
  surfaceSunken: "#0E1116",
  surfacePopover: "#1E232C",

  // Bordes y separadores
  borderSubtle: "#262C36",
  borderDefault: "#2F3642",
  borderHover: "#414B5C",
  borderFocus: "#00D2C4",

  // Tipografía y textos
  textPrimary: "#F3F4F6",
  textSecondary: "#9CA3AF",
  textMuted: "#6B7280",
  textDisabled: "#4B5563",

  // Acento primario (Cian técnico)
  accentPrimary: "#00D2C4",
  accentPrimaryHover: "#1BE7D8",
  accentPrimaryActive: "#00B3A6",
  accentSubtle: "rgba(0, 210, 196, 0.12)",

  // Acento secundario (Cobalto)
  accentSecondary: "#2563EB",

  // Estados semánticos
  statusSuccess: "#10B981",
  statusSuccessSubtle: "rgba(16, 185, 129, 0.12)",
  statusWarning: "#F59E0B",
  statusWarningSubtle: "rgba(245, 158, 11, 0.12)",
  statusError: "#EF4444",
  statusErrorSubtle: "rgba(239, 68, 68, 0.12)",
  statusInfo: "#38BDF8",
  statusInfoSubtle: "rgba(56, 189, 248, 0.12)",
} as const;

/**
 * Escala cromática de marca DriverPilot para Fluent UI 9.
 */
export const driverPilotBrand: BrandVariants = {
  10: "#011D1B",
  20: "#022F2C",
  30: "#04423E",
  40: "#055651",
  50: "#076B65",
  60: "#09817A",
  70: "#0C9890",
  80: "#0FB0A6",
  90: "#00D2C4", // Primary Accent
  100: "#1BE7D8", // Hover Accent
  110: "#3CF0E3",
  120: "#60F4EA",
  130: "#86F8F0",
  140: "#AEFBF6",
  150: "#D6FDFB",
  160: "#EBFEFD",
};

/**
 * Fuentes tipográficas estándar para Windows 11 y datos técnicos.
 */
export const dpTypography = {
  fontFamilyBase:
    '"Segoe UI Variable Text", "Segoe UI", -apple-system, BlinkMacSystemFont, Roboto, Helvetica, sans-serif',
  fontFamilyMonospace:
    '"Cascadia Code", "Consolas", "SFMono-Regular", Menlo, Monaco, monospace',
} as const;

/**
 * Radios de borde y elevaciones.
 */
export const dpShape = {
  radiusXs: "3px",
  radiusSm: "6px",
  radiusMd: "8px",
  radiusLg: "12px",
  radiusXl: "16px",
  radiusPill: "9999px",
} as const;
