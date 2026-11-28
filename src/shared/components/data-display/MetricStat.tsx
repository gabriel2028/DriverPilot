import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { ChevronRight16Regular } from "@fluentui/react-icons";
import { dpColors } from "../../theme/tokens";

interface MetricStatProps {
  label: string;
  value: number | string;
  subtext: string;
  semanticColor: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  clickable?: boolean;
  tag?: string;
  ariaLabel?: string;
}

const useStyles = makeStyles({
  card: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("14px", "16px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
    transition: "border-color 0.2s, background-color 0.2s, transform 0.1s ease",
    position: "relative",
    overflow: "hidden",
  },
  clickableCard: {
    cursor: "pointer",
    userSelect: "none",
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
  accentBar: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    width: "4px",
  },
  topRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  labelGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
    flexWrap: "wrap",
  },
  label: {
    fontSize: "12px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  tagPill: {
    fontSize: "10px",
    fontWeight: 600,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    color: dpColors.textMuted,
    ...shorthands.padding("1px", "6px"),
    ...shorthands.borderRadius("4px"),
    letterSpacing: "0.2px",
    textTransform: "uppercase",
  },
  iconBox: {
    display: "flex",
    alignItems: "center",
    fontSize: "16px",
  },
  valueRow: {
    display: "flex",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  value: {
    fontSize: "24px",
    fontWeight: 600,
    lineHeight: "28px",
    color: dpColors.textPrimary,
    fontFamily: '"Segoe UI Variable Display", "Segoe UI", sans-serif',
  },
  subtext: {
    fontSize: "11px",
    color: dpColors.textMuted,
    lineHeight: "15px",
  },
  actionHint: {
    fontSize: "11px",
    color: dpColors.accentPrimary,
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("2px"),
    marginTop: "2px",
    fontWeight: 500,
  },
});

export const MetricStat: React.FC<MetricStatProps> = ({
  label,
  value,
  subtext,
  semanticColor,
  icon,
  onClick,
  clickable = false,
  tag,
  ariaLabel,
}) => {
  const styles = useStyles();

  const isInteractive = clickable || Boolean(onClick);

  return (
    <div
      className={`${styles.card} ${isInteractive ? styles.clickableCard : ""}`}
      onClick={onClick}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-label={ariaLabel || `${label}: ${value}. ${subtext}`}
      onKeyDown={(e) => {
        if (isInteractive && onClick && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick();
        }
      }}
    >
      <div
        className={styles.accentBar}
        style={{ backgroundColor: semanticColor }}
      />
      <div className={styles.topRow}>
        <div className={styles.labelGroup}>
          <span className={styles.label}>{label}</span>
          {tag && <span className={styles.tagPill}>{tag}</span>}
        </div>
        {icon && (
          <span className={styles.iconBox} style={{ color: semanticColor }}>
            {icon}
          </span>
        )}
      </div>
      <div className={styles.valueRow}>
        <div className={styles.value}>{value}</div>
        {isInteractive && (
          <span className={styles.actionHint}>
            Ver <ChevronRight16Regular />
          </span>
        )}
      </div>
      <div className={styles.subtext}>{subtext}</div>
    </div>
  );
};
