import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { dpColors } from "../../theme/tokens";

interface MetricStatProps {
  label: string;
  value: number | string;
  subtext: string;
  semanticColor: string;
  icon?: React.ReactNode;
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
    transition: "border-color 0.2s, background-color 0.2s",
    position: "relative",
    overflow: "hidden",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.borderHover),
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
  label: {
    fontSize: "12px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  iconBox: {
    display: "flex",
    alignItems: "center",
    fontSize: "16px",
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
  },
});

export const MetricStat: React.FC<MetricStatProps> = ({
  label,
  value,
  subtext,
  semanticColor,
  icon,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.card}>
      <div
        className={styles.accentBar}
        style={{ backgroundColor: semanticColor }}
      />
      <div className={styles.topRow}>
        <span className={styles.label}>{label}</span>
        {icon && (
          <span className={styles.iconBox} style={{ color: semanticColor }}>
            {icon}
          </span>
        )}
      </div>
      <div className={styles.value}>{value}</div>
      <div className={styles.subtext}>{subtext}</div>
    </div>
  );
};
