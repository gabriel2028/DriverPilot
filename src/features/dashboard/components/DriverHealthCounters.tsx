import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import {
  CheckmarkCircle20Filled,
  Warning20Filled,
  DismissCircle20Filled,
  ErrorCircle20Filled,
  Info20Filled,
} from "@fluentui/react-icons";
import { MetricStat } from "../../../shared/components/data-display/MetricStat";
import { useScan } from "../../../app/providers/ScanContext";
import { dpColors } from "../../../shared/theme/tokens";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
    marginBottom: "24px",
  },
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    ...shorthands.gap("14px"),
  },
});

export const DriverHealthCounters: React.FC = () => {
  const styles = useStyles();
  const { scanState } = useScan();

  const isScanned = scanState.lastScanDate !== null;

  return (
    <section className={styles.container} aria-label="Resumen de salud de controladores">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Resumen de Controladores</h2>
      </div>

      <div className={styles.grid}>
        <MetricStat
          label="Correctos"
          value={isScanned ? scanState.devicesAuditedCount : "-"}
          subtext={isScanned ? "Firma WHQL válida" : "Pendiente de análisis"}
          semanticColor={dpColors.statusSuccess}
          icon={<CheckmarkCircle20Filled />}
        />
        <MetricStat
          label="Desactualizados"
          value={isScanned ? scanState.outdatedDriversCount : "-"}
          subtext={isScanned ? "Avisos disponibles" : "Pendiente de análisis"}
          semanticColor={dpColors.statusWarning}
          icon={<Warning20Filled />}
        />
        <MetricStat
          label="Sin Controlador"
          value={isScanned ? scanState.devicesWithoutDriverCount : "-"}
          subtext={isScanned ? "Código 28 de Windows" : "Pendiente de análisis"}
          semanticColor={dpColors.statusError}
          icon={<DismissCircle20Filled />}
        />
        <MetricStat
          label="Con Problemas"
          value={isScanned ? scanState.devicesWithIssuesCount : "-"}
          subtext={isScanned ? "Código 10 / 43" : "Pendiente de análisis"}
          semanticColor="#DC2626"
          icon={<ErrorCircle20Filled />}
        />
        <MetricStat
          label="Pendiente Revisión"
          value={isScanned ? scanState.pendingReviewCount : "-"}
          subtext={isScanned ? "En espera de verificación" : "Pendiente de análisis"}
          semanticColor={dpColors.statusInfo}
          icon={<Info20Filled />}
        />
      </div>
    </section>
  );
};
