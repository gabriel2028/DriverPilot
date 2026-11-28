import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import {
  CheckmarkCircle16Filled,
  Warning16Filled,
  DismissCircle16Filled,
  Info16Filled,
  Circle16Filled,
} from "@fluentui/react-icons";
import { dpColors } from "../../theme/tokens";

export type BadgeSemanticType =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

interface StatusBadgeProps {
  type: BadgeSemanticType;
  label: string;
  icon?: React.ReactNode;
  title?: string;
}

const useStyles = makeStyles({
  badge: {
    display: "inline-flex",
    alignItems: "center",
    ...shorthands.gap("4px"),
    ...shorthands.padding("2px", "8px"),
    ...shorthands.borderRadius("6px"),
    fontSize: "12px",
    lineHeight: "16px",
    fontWeight: 500,
    whiteSpace: "nowrap",
    ...shorthands.border("1px", "solid", "transparent"),
    transition: "all 0.15s ease-in-out",
  },
  success: {
    backgroundColor: dpColors.statusSuccessSubtle,
    color: dpColors.statusSuccess,
    ...shorthands.borderColor("rgba(16, 185, 129, 0.3)"),
  },
  warning: {
    backgroundColor: dpColors.statusWarningSubtle,
    color: dpColors.statusWarning,
    ...shorthands.borderColor("rgba(245, 158, 11, 0.3)"),
  },
  error: {
    backgroundColor: dpColors.statusErrorSubtle,
    color: dpColors.statusError,
    ...shorthands.borderColor("rgba(239, 68, 68, 0.3)"),
  },
  info: {
    backgroundColor: dpColors.statusInfoSubtle,
    color: dpColors.statusInfo,
    ...shorthands.borderColor("rgba(56, 189, 248, 0.3)"),
  },
  neutral: {
    backgroundColor: "rgba(156, 163, 175, 0.1)",
    color: dpColors.textSecondary,
    ...shorthands.borderColor(dpColors.borderSubtle),
  },
  iconWrapper: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
  },
});

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  type,
  label,
  icon,
  title,
}) => {
  const styles = useStyles();

  const getDefaultIcon = () => {
    switch (type) {
      case "success":
        return <CheckmarkCircle16Filled />;
      case "warning":
        return <Warning16Filled />;
      case "error":
        return <DismissCircle16Filled />;
      case "info":
        return <Info16Filled />;
      case "neutral":
      default:
        return <Circle16Filled style={{ fontSize: 10 }} />;
    }
  };

  return (
    <span
      className={`${styles.badge} ${styles[type]}`}
      title={title || label}
      role="status"
    >
      <span className={styles.iconWrapper}>{icon || getDefaultIcon()}</span>
      <span>{label}</span>
    </span>
  );
};
