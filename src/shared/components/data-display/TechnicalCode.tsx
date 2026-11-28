import React, { useState } from "react";
import { makeStyles, shorthands, Button, Tooltip } from "@fluentui/react-components";
import { Copy20Regular, Checkmark20Regular } from "@fluentui/react-icons";
import { dpColors } from "../../theme/tokens";

interface TechnicalCodeProps {
  value: string;
  label?: string;
  truncate?: boolean;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("4px"),
    ...shorthands.padding("4px", "8px"),
    ...shorthands.gap("8px"),
    fontFamily: '"Cascadia Code", "Consolas", monospace',
    fontSize: "12px",
    lineHeight: "16px",
    color: dpColors.textPrimary,
    maxWidth: "100%",
  },
  codeText: {
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    userSelect: "text",
    color: "#E5E7EB",
  },
  copyButton: {
    minWidth: "24px",
    height: "24px",
    ...shorthands.padding("0", "4px"),
    color: dpColors.textSecondary,
    ":hover": {
      color: dpColors.accentPrimary,
    },
  },
});

export const TechnicalCode: React.FC<TechnicalCodeProps> = ({
  value,
  label,
  truncate = true,
}) => {
  const styles = useStyles();
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={styles.container} title={value}>
      <span
        className={truncate ? styles.codeText : undefined}
        style={{ whiteSpace: truncate ? "nowrap" : "pre-wrap" }}
      >
        {value}
      </span>
      <Tooltip
        content={copied ? "¡Copiado al portapapeles!" : label || "Copiar valor"}
        relationship="label"
      >
        <Button
          appearance="subtle"
          size="small"
          className={styles.copyButton}
          onClick={handleCopy}
          icon={copied ? <Checkmark20Regular style={{ color: dpColors.statusSuccess }} /> : <Copy20Regular />}
          aria-label={label || "Copiar al portapapeles"}
        />
      </Tooltip>
    </div>
  );
};
