import { createDarkTheme, Theme } from "@fluentui/react-components";
import { driverPilotBrand, dpColors, dpTypography } from "./tokens";

/**
 * Tema oscuro de Fluent UI 9 personalizado para DriverPilot.
 * Mapea tokens de diseño específicos sobre el sistema de Fluent UI.
 */
export const driverPilotDarkTheme: Theme = {
  ...createDarkTheme(driverPilotBrand),
  colorNeutralBackground1: dpColors.bgBase,
  colorNeutralBackground2: dpColors.bgSecondary,
  colorNeutralBackground3: dpColors.surfaceCard,
  colorNeutralBackground4: dpColors.surfaceCardHover,
  colorNeutralBackground5: dpColors.surfaceCardPressed,
  colorNeutralBackground6: dpColors.surfaceSunken,
  colorNeutralBackgroundInverted: dpColors.textPrimary,
  colorNeutralStroke1: dpColors.borderDefault,
  colorNeutralStroke2: dpColors.borderSubtle,
  colorNeutralStrokeAccessible: dpColors.borderHover,
  colorNeutralForeground1: dpColors.textPrimary,
  colorNeutralForeground2: dpColors.textSecondary,
  colorNeutralForeground3: dpColors.textMuted,
  colorNeutralForegroundDisabled: dpColors.textDisabled,
  colorBrandBackground: dpColors.accentPrimary,
  colorBrandBackgroundHover: dpColors.accentPrimaryHover,
  colorBrandBackgroundPressed: dpColors.accentPrimaryActive,
  colorBrandForeground1: dpColors.accentPrimary,
  colorBrandForeground2: dpColors.accentPrimaryHover,
  colorBrandStroke1: dpColors.accentPrimary,
  colorBrandStroke2: dpColors.accentPrimaryHover,
  fontFamilyBase: dpTypography.fontFamilyBase,
  fontFamilyMonospace: dpTypography.fontFamilyMonospace,
};
