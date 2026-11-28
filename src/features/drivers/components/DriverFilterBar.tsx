import React from "react";
import { makeStyles, shorthands, Input } from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { DriverStatus } from "../../../shared/types/driver.types";
import { dpColors } from "../../../shared/theme/tokens";

interface DriverFilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedStatus: DriverStatus | "all";
  onStatusChange: (status: DriverStatus | "all") => void;
  totalCount: number;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("14px"),
    flexWrap: "wrap",
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("12px", "16px"),
  },
  searchInput: {
    minWidth: "260px",
    flexGrow: 1,
    backgroundColor: dpColors.surfaceSunken,
    color: dpColors.textPrimary,
  },
  statusButtonGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
    flexWrap: "wrap",
  },
  filterBtn: {
    ...shorthands.padding("4px", "10px"),
    ...shorthands.borderRadius("6px"),
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    backgroundColor: "transparent",
    color: dpColors.textSecondary,
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      color: dpColors.textPrimary,
    },
  },
  filterBtnActive: {
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    fontWeight: 600,
    ...shorthands.borderColor(dpColors.accentPrimary),
  },
  countBadge: {
    fontSize: "12px",
    color: dpColors.textMuted,
  },
});

export const DriverFilterBar: React.FC<DriverFilterBarProps> = ({
  searchQuery,
  onSearchChange,
  selectedStatus,
  onStatusChange,
  totalCount,
}) => {
  const styles = useStyles();

  const statusOptions: Array<{ id: DriverStatus | "all"; label: string }> = [
    { id: "all", label: "Todos" },
    { id: "ok", label: "Correctos" },
    { id: "outdated", label: "Desactualizados" },
    { id: "missing", label: "Sin controlador" },
    { id: "error", label: "Con problemas" },
    { id: "pending", label: "Pendientes de revisión" },
  ];

  return (
    <div className={styles.container}>
      <Input
        className={styles.searchInput}
        placeholder="Buscar controlador por nombre, fabricante o versión..."
        contentBefore={<Search20Regular />}
        value={searchQuery}
        onChange={(_, data) => onSearchChange(data.value)}
        aria-label="Buscar en tabla de controladores"
      />

      <div className={styles.statusButtonGroup} role="group" aria-label="Filtro por estado de controlador">
        {statusOptions.map((opt) => {
          const isActive = selectedStatus === opt.id;
          return (
            <button
              key={opt.id}
              className={`${styles.filterBtn} ${isActive ? styles.filterBtnActive : ""}`}
              onClick={() => onStatusChange(opt.id)}
              aria-pressed={isActive}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className={styles.countBadge}>
        {totalCount} controladores auditados
      </div>
    </div>
  );
};
