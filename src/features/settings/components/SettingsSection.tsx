import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { dpColors } from "../../../shared/theme/tokens";

interface SettingsSectionProps {
  title: string;
  description?: string;
  children: React.ReactNode;
}

const useStyles = makeStyles({
  card: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("12px"),
    ...shorthands.padding("20px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("16px"),
  },
  header: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
    paddingBottom: "12px",
  },
  title: {
    fontSize: "14px",
    fontWeight: 600,
    color: dpColors.textPrimary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  description: {
    fontSize: "12px",
    color: dpColors.textSecondary,
    lineHeight: "18px",
  },
  content: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("14px"),
  },
});

export const SettingsSection: React.FC<SettingsSectionProps> = ({
  title,
  description,
  children,
}) => {
  const styles = useStyles();

  return (
    <section className={styles.card} aria-labelledby={`settings-sec-${title}`}>
      <div className={styles.header}>
        <h2 id={`settings-sec-${title}`} className={styles.title}>
          {title}
        </h2>
        {description && <p className={styles.description}>{description}</p>}
      </div>
      <div className={styles.content}>{children}</div>
    </section>
  );
};
