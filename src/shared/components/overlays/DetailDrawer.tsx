import React from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import { Dismiss20Regular } from "@fluentui/react-icons";
import { dpColors } from "../../theme/tokens";

interface DetailDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  width?: string;
}

const useStyles = makeStyles({
  overlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    backdropFilter: "blur(2px)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "flex-end",
    transition: "opacity 0.2s ease",
  },
  drawer: {
    width: "440px",
    maxWidth: "85vw",
    height: "100%",
    backgroundColor: dpColors.surfacePopover,
    ...shorthands.borderLeft("1px", "solid", dpColors.borderHover),
    boxShadow: "0 8px 32px rgba(0, 0, 0, 0.7)",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    animationDuration: "0.2s",
    animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    ...shorthands.padding("18px", "20px"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
    backgroundColor: dpColors.bgSecondary,
  },
  titleGroup: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
  },
  title: {
    fontSize: "16px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  subtitle: {
    fontSize: "12px",
    color: dpColors.textSecondary,
  },
  body: {
    ...shorthands.padding("20px"),
    overflowY: "auto",
    flexGrow: 1,
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("16px"),
  },
});

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  width,
}) => {
  const styles = useStyles();

  if (!open) return null;

  return (
    <div className={styles.overlay} onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={styles.drawer}
        style={width ? { width } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h2 className={styles.title}>{title}</h2>
            {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
          </div>
          <Button
            appearance="subtle"
            size="medium"
            icon={<Dismiss20Regular />}
            onClick={onClose}
            aria-label="Cerrar panel de detalles"
          />
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
};
