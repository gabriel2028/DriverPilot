import React from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import { dpColors } from "../../theme/tokens";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  technicalHint?: string;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    ...shorthands.padding("48px", "24px"),
    ...shorthands.gap("16px"),
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "dashed", dpColors.borderDefault),
    ...shorthands.borderRadius("12px"),
    width: "100%",
    boxSizing: "border-box",
  },
  iconContainer: {
    fontSize: "48px",
    color: dpColors.textMuted,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "4px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  description: {
    fontSize: "14px",
    color: dpColors.textSecondary,
    maxWidth: "520px",
    lineHeight: "20px",
  },
  technicalHint: {
    fontSize: "12px",
    color: dpColors.textMuted,
    fontFamily: '"Cascadia Code", monospace',
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.padding("4px", "12px"),
    ...shorthands.borderRadius("4px"),
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
  },
  actionButton: {
    marginTop: "8px",
  },
});

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  technicalHint,
}) => {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      <div className={styles.iconContainer}>{icon}</div>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.description}>{description}</p>
      {technicalHint && (
        <div className={styles.technicalHint}>{technicalHint}</div>
      )}
      {actionLabel && onAction && (
        <Button
          appearance="primary"
          onClick={onAction}
          className={styles.actionButton}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
