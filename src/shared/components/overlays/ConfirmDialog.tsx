import React from "react";
import {
  Dialog,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogContent,
  DialogActions,
  Button,
  makeStyles,
  shorthands,
} from "@fluentui/react-components";
import { dpColors } from "../../theme/tokens";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
  isDestructive?: boolean;
}

const useStyles = makeStyles({
  surface: {
    backgroundColor: dpColors.surfacePopover,
    ...shorthands.border("1px", "solid", dpColors.borderHover),
    ...shorthands.borderRadius("14px"),
    boxShadow: "0 12px 36px rgba(0, 0, 0, 0.6)",
    color: dpColors.textPrimary,
    maxWidth: "520px",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  content: {
    color: dpColors.textSecondary,
    fontSize: "14px",
    lineHeight: "22px",
    ...shorthands.padding("12px", "0"),
  },
});

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  open,
  onOpenChange,
  title,
  children,
  confirmLabel = "Aceptar",
  cancelLabel,
  onConfirm,
  onCancel,
  isDestructive = false,
}) => {
  const styles = useStyles();

  return (
    <Dialog open={open} onOpenChange={(_, data) => onOpenChange(data.open)}>
      <DialogSurface className={styles.surface}>
        <DialogBody>
          <DialogTitle className={styles.title}>{title}</DialogTitle>
          <DialogContent className={styles.content}>{children}</DialogContent>
          <DialogActions>
            {cancelLabel && (
              <Button
                appearance="secondary"
                onClick={() => {
                  onCancel?.();
                  onOpenChange(false);
                }}
              >
                {cancelLabel}
              </Button>
            )}
            <Button
              appearance={isDestructive ? "subtle" : "primary"}
              onClick={() => {
                onConfirm?.();
                onOpenChange(false);
              }}
              style={
                !isDestructive
                  ? {
                      backgroundColor: dpColors.accentPrimary,
                      color: "#0B0D10",
                      fontWeight: 600,
                    }
                  : undefined
              }
            >
              {confirmLabel}
            </Button>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};
