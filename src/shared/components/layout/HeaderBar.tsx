import React from "react";
import { makeStyles, shorthands, Button, Tooltip } from "@fluentui/react-components";
import { Settings20Regular, Desktop20Regular, Clock20Regular } from "@fluentui/react-icons";
import { useNavigation } from "../../../app/navigation/navigationContext";
import { useScan } from "../../../app/providers/ScanContext";
import { NavigationSection } from "../../types/navigation.types";
import { dpColors } from "../../theme/tokens";

const useStyles = makeStyles({
  header: {
    height: "60px",
    backgroundColor: dpColors.bgSecondary,
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
    ...shorthands.padding("0", "24px"),
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    userSelect: "none",
    flexShrink: 0,
  },
  leftGroup: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("2px"),
  },
  title: {
    fontSize: "16px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  subtitle: {
    fontSize: "12px",
    color: dpColors.textSecondary,
    maxWidth: "500px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  rightGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
  },
  systemPill: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    ...shorthands.borderRadius("6px"),
    ...shorthands.padding("4px", "10px"),
    fontSize: "12px",
    color: dpColors.textSecondary,
  },
  icon: {
    color: dpColors.accentPrimary,
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
  },
  quickSettingsBtn: {
    color: dpColors.textSecondary,
    ":hover": {
      color: dpColors.accentPrimary,
    },
  },
});

export const HeaderBar: React.FC = () => {
  const styles = useStyles();
  const { activeSection, sections, setActiveSection } = useNavigation();
  const { scanState } = useScan();

  const currentSection = sections.find((s: NavigationSection) => s.id === activeSection) || sections[0];

  const scanDateLabel = scanState.lastScanDate
    ? `Último análisis: ${scanState.lastScanDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
    : "Último análisis: Ninguno";

  const scanDateTitle = scanState.lastScanDate
    ? `Análisis ejecutado el ${scanState.lastScanDate.toLocaleDateString()} a las ${scanState.lastScanDate.toLocaleTimeString()}`
    : "Sin auditoría de hardware previa en esta sesión";

  return (
    <header className={styles.header}>
      <div className={styles.leftGroup}>
        <h1 className={styles.title}>{currentSection.label}</h1>
        <p className={styles.subtitle}>{currentSection.description}</p>
      </div>

      <div className={styles.rightGroup}>
        <div className={styles.systemPill} title="Estación de trabajo local detectada">
          <span className={styles.icon}>
            <Desktop20Regular />
          </span>
          <span>PC Local</span>
        </div>

        <div className={styles.systemPill} title={scanDateTitle}>
          <span className={styles.icon}>
            <Clock20Regular />
          </span>
          <span>{scanDateLabel}</span>
        </div>

        <Tooltip content="Ir a Configuración" relationship="label">
          <Button
            appearance="subtle"
            size="medium"
            className={styles.quickSettingsBtn}
            icon={<Settings20Regular />}
            onClick={() => setActiveSection("settings")}
            aria-label="Abrir Configuración"
          />
        </Tooltip>
      </div>
    </header>
  );
};
