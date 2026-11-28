import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { HardwareCategory } from "../../../shared/types/hardware.types";
import { dpColors } from "../../../shared/theme/tokens";

interface HardwareCategoryNavProps {
  selectedCategory: HardwareCategory;
  onSelectCategory: (category: HardwareCategory) => void;
}

const CATEGORIES: Array<{ id: HardwareCategory; label: string }> = [
  { id: "all", label: "Todas" },
  { id: "processor", label: "Procesador" },
  { id: "motherboard", label: "Placa Base" },
  { id: "gpu", label: "GPU" },
  { id: "memory", label: "Memoria" },
  { id: "storage", label: "Almacenamiento" },
  { id: "network", label: "Red" },
  { id: "audio", label: "Audio" },
  { id: "usb", label: "USB" },
  { id: "other", label: "Otros" },
];

const useStyles = makeStyles({
  container: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
    overflowX: "auto",
    ...shorthands.padding("4px", "0"),
    "::-webkit-scrollbar": {
      height: "4px",
    },
  },
  chip: {
    display: "inline-flex",
    alignItems: "center",
    ...shorthands.padding("6px", "14px"),
    ...shorthands.borderRadius("20px"),
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    backgroundColor: dpColors.surfaceCard,
    color: dpColors.textSecondary,
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "all 0.15s ease",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      color: dpColors.textPrimary,
      ...shorthands.borderColor(dpColors.borderHover),
    },
  },
  chipActive: {
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    fontWeight: 600,
    ...shorthands.borderColor(dpColors.accentPrimary),
    ":hover": {
      backgroundColor: dpColors.accentSubtle,
    },
  },
});

export const HardwareCategoryNav: React.FC<HardwareCategoryNavProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.container} role="tablist" aria-label="Categorías de hardware">
      {CATEGORIES.map((cat) => {
        const isActive = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            role="tab"
            aria-selected={isActive}
            className={`${styles.chip} ${isActive ? styles.chipActive : ""}`}
            onClick={() => onSelectCategory(cat.id)}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
};
