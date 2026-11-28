import React from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import { ShieldCheckmark20Filled, Search20Filled } from "@fluentui/react-icons";
import { useScan } from "../../../app/providers/ScanContext";
import { dpColors } from "../../../shared/theme/tokens";

const useStyles = makeStyles({
  banner: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("12px"),
    ...shorthands.padding("20px", "24px"),
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: "24px",
    position: "relative",
    overflow: "hidden",
  },
  accentLine: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: "4px",
    backgroundColor: dpColors.accentPrimary,
  },
  leftCol: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
    maxWidth: "800px",
  },
  badgeRow: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
  },
  statusBadge: {
    display: "inline-flex",
    alignItems: "center",
    ...shorthands.gap("4px"),
    ...shorthands.padding("2px", "8px"),
    ...shorthands.borderRadius("4px"),
    fontSize: "11px",
    fontWeight: 600,
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    textTransform: "uppercase",
  },
  title: {
    fontSize: "18px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  description: {
    fontSize: "13px",
    lineHeight: "20px",
    color: dpColors.textSecondary,
  },
  actionButton: {
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderHover),
    color: dpColors.textPrimary,
    fontWeight: 600,
    fontSize: "13px",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.accentPrimary),
      color: dpColors.accentPrimary,
    },
  },
});

export const QuickScanBanner: React.FC = () => {
  const styles = useStyles();
  const { requestScan } = useScan();

  return (
    <section className={styles.banner} aria-label="Bienvenida e información de auditoría">
      <div className={styles.accentLine} />
      <div className={styles.leftCol}>
        <div className={styles.badgeRow}>
          <span className={styles.statusBadge}>
            <ShieldCheckmark20Filled style={{ fontSize: 13 }} />
            Ingeniería de Precisión • Código Abierto
          </span>
        </div>
        <h2 className={styles.title}>Auditoría de Hardware y Controladores para Windows</h2>
        <p className={styles.description}>
          DriverPilot ofrece inspección transparente y rigurosa sin bloatware ni telemetría invasiva.
          Todavía no se ha generado un inventario local en esta sesión. Iniciá la auditoría desde la barra inferior
          para conocer el estado de tus componentes cuando el backend nativo esté enlazado.
        </p>
      </div>
      <div>
        <Button
          appearance="secondary"
          size="medium"
          className={styles.actionButton}
          icon={<Search20Filled />}
          onClick={requestScan}
        >
          Consultar estado
        </Button>
      </div>
    </section>
  );
};
