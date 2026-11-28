import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { dpColors } from "../../../shared/theme/tokens";

interface HardwareSummaryCardProps {
  title: string;
  category: string;
  icon: React.ReactNode;
  detectedName?: string;
  specs?: string[];
  statusNote?: string;
  onClick?: () => void;
}

const useStyles = makeStyles({
  card: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("12px"),
    ...shorthands.padding("18px", "20px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
    position: "relative",
    transition: "border-color 0.2s, background-color 0.2s, transform 0.1s ease",
  },
  clickableCard: {
    cursor: "pointer",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.borderHover),
      transform: "translateY(-1px)",
    },
    ":active": {
      transform: "translateY(0)",
    },
    ":focus-visible": {
      outlineWidth: "2px",
      outlineStyle: "solid",
      outlineColor: dpColors.accentPrimary,
    },
  },
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("10px"),
  },
  iconBox: {
    width: "36px",
    height: "36px",
    ...shorthands.borderRadius("8px"),
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    color: dpColors.accentPrimary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  title: {
    fontSize: "14px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  category: {
    fontSize: "11px",
    color: dpColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
    ...shorthands.padding("8px", "0"),
    minHeight: "56px",
  },
  deviceName: {
    fontSize: "15px",
    fontWeight: 600,
    color: dpColors.textPrimary,
    lineHeight: "20px",
  },
  specItem: {
    fontSize: "12px",
    color: dpColors.textSecondary,
    lineHeight: "18px",
  },
  emptyPlaceholder: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
    color: dpColors.textMuted,
    fontSize: "13px",
  },
  emptyTitle: {
    color: dpColors.textSecondary,
    fontWeight: 500,
  },
  emptySubtitle: {
    fontSize: "12px",
    color: dpColors.textMuted,
  },
  footer: {
    ...shorthands.borderTop("1px", "solid", dpColors.borderSubtle),
    paddingTop: "10px",
    fontSize: "11px",
    color: dpColors.textMuted,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
});

export const HardwareSummaryCard: React.FC<HardwareSummaryCardProps> = ({
  title,
  category,
  icon,
  detectedName,
  specs,
  statusNote = "Pendiente de enumeración nativa",
  onClick,
}) => {
  const styles = useStyles();

  const isClickable = Boolean(onClick);

  return (
    <div
      className={`${styles.card} ${isClickable ? styles.clickableCard : ""}`}
      onClick={onClick}
      role={isClickable ? "button" : undefined}
      tabIndex={isClickable ? 0 : undefined}
      onKeyDown={(e) => {
        if (isClickable && onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <div className={styles.iconBox}>{icon}</div>
          <div>
            <h3 className={styles.title}>{title}</h3>
            <span className={styles.category}>{category}</span>
          </div>
        </div>
      </div>

      <div className={styles.content}>
        {detectedName ? (
          <>
            <span className={styles.deviceName}>{detectedName}</span>
            {specs?.map((spec, index) => (
              <span key={index} className={styles.specItem}>
                {spec}
              </span>
            ))}
          </>
        ) : (
          <div className={styles.emptyPlaceholder}>
            <span className={styles.emptyTitle}>Todavía no se realizó un análisis</span>
            <span className={styles.emptySubtitle}>
              Los detalles técnicos se detectarán al ejecutar el análisis.
            </span>
          </div>
        )}
      </div>

      <div className={styles.footer}>
        <span>{statusNote}</span>
        <span style={{ color: dpColors.accentPrimary }}>SetupAPI / Win32</span>
      </div>
    </div>
  );
};
