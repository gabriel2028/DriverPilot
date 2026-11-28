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
import { useNavigation } from "../../../app/navigation/navigationContext";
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
    flexWrap: "wrap",
    ...shorthands.gap("8px"),
  },
  sectionTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  inventorySummary: {
    fontSize: "12px",
    color: dpColors.textMuted,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    ...shorthands.gap("14px"),
  },
});

export const DriverHealthCounters: React.FC = () => {
  const styles = useStyles();
  const { scanState } = useScan();
  const { navigateToHardware, navigateToDrivers } = useNavigation();

  const isScanned = scanState.lastScanDate !== null;

  // Derivación dinámica de descripciones basadas en datos reales
  // 1. Sin controlador (códigos 1 y 28)
  const missingDriverDevices = scanState.devices.filter(
    (d) => d.pnpStatus === "driver_not_installed" || d.pnpStatus === "not_configured"
  );
  let missingDriverSubtext = "Pendiente de análisis";
  if (isScanned) {
    if (missingDriverDevices.length === 0) {
      missingDriverSubtext = "No se detectaron dispositivos sin controlador";
    } else {
      const code28 = missingDriverDevices.filter((d) => d.errorCode === 28).length;
      const code1 = missingDriverDevices.filter((d) => d.errorCode === 1).length;
      if (code28 > 0 && code1 === 0) {
        missingDriverSubtext = `${code28} dispositivo sin controlador (Código 28)`;
      } else if (code1 > 0 && code28 === 0) {
        missingDriverSubtext = `${code1} dispositivo no configurado (Código 1)`;
      } else {
        missingDriverSubtext = `${code28} con Código 28, ${code1} con Código 1`;
      }
    }
  }

  // 2. Con problemas operativos (código 10, 22, 43, etc.)
  const problemDevices = scanState.devices.filter(
    (d) =>
      d.pnpStatus === "disabled" ||
      d.pnpStatus === "driver_failed_start" ||
      d.pnpStatus === "failed_post_start" ||
      d.pnpStatus === "unknown_problem"
  );
  let problemsSubtext = "Pendiente de análisis";
  if (isScanned) {
    if (problemDevices.length === 0) {
      problemsSubtext = "Sin errores de funcionamiento reportados";
    } else if (problemDevices.length === 1) {
      const p = problemDevices[0];
      if (p.pnpStatus === "disabled") {
        problemsSubtext = "1 dispositivo deshabilitado (Código 22)";
      } else if (p.pnpStatus === "driver_failed_start") {
        problemsSubtext = "1 dispositivo con error al iniciar (Código 10)";
      } else if (p.pnpStatus === "failed_post_start") {
        problemsSubtext = "1 dispositivo con fallo posterior (Código 43)";
      } else {
        problemsSubtext = `1 dispositivo con problema (Código ${p.errorCode ?? "?"})`;
      }
    } else {
      problemsSubtext = `${problemDevices.length} dispositivos con problemas de funcionamiento`;
    }
  }

  // 3. Desactualizados
  const outdatedSubtext = isScanned
    ? scanState.outdatedDriversCount === 0
      ? "Comparación de controladores no realizada"
      : `${scanState.outdatedDriversCount} actualización(es) oficial(es) verificada(s)`
    : "Pendiente de análisis";

  // 4. Correctos
  const okSubtext = isScanned
    ? scanState.devicesOkCount > 0
      ? "Sin problemas PnP activos"
      : "Sin dispositivos auditados"
    : "Pendiente de análisis";

  // 5. Pendiente de revisión (métrica complementaria)
  const pendingReviewSubtext = isScanned
    ? scanState.pendingReviewCount > 0
      ? `${scanState.pendingReviewCount} dispositivo(s) requieren atención manual`
      : "Sin revisiones pendientes"
    : "Pendiente de análisis";

  return (
    <section className={styles.container} aria-label="Resumen de salud de controladores">
      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>Resumen de Controladores</h2>
        {isScanned && (
          <span className={styles.inventorySummary}>
            Inventario total: {scanState.devicesAuditedCount} dispositivos ({scanState.devicesOkCount} Correctos + {problemDevices.length} Con Problemas + {missingDriverDevices.length} Sin Controlador)
          </span>
        )}
      </div>

      <div className={styles.grid}>
        <MetricStat
          label="Correctos"
          value={isScanned ? scanState.devicesOkCount : "-"}
          subtext={okSubtext}
          semanticColor={dpColors.statusSuccess}
          icon={<CheckmarkCircle20Filled />}
          clickable={isScanned}
          onClick={isScanned ? () => navigateToHardware("ok") : undefined}
          ariaLabel="Filtrar dispositivos correctos en Mi PC"
        />
        <MetricStat
          label="Desactualizados"
          value={isScanned ? scanState.outdatedDriversCount : "-"}
          subtext={outdatedSubtext}
          semanticColor={dpColors.statusWarning}
          icon={<Warning20Filled />}
          clickable={isScanned}
          onClick={isScanned ? () => navigateToDrivers("outdated") : undefined}
          ariaLabel="Ver controladores desactualizados en Controladores"
        />
        <MetricStat
          label="Sin Controlador"
          value={isScanned ? scanState.devicesWithoutDriverCount : "-"}
          subtext={missingDriverSubtext}
          semanticColor={dpColors.statusError}
          icon={<DismissCircle20Filled />}
          clickable={isScanned}
          onClick={isScanned ? () => navigateToHardware("missing_driver") : undefined}
          ariaLabel="Filtrar dispositivos sin controlador en Mi PC"
        />
        <MetricStat
          label="Con Problemas"
          value={isScanned ? scanState.devicesWithProblemsCount : "-"}
          subtext={problemsSubtext}
          semanticColor="#DC2626"
          icon={<ErrorCircle20Filled />}
          clickable={isScanned}
          onClick={isScanned ? () => navigateToHardware("with_problems") : undefined}
          ariaLabel="Filtrar dispositivos con problemas PnP en Mi PC"
        />
        <MetricStat
          label="Pendiente Revisión"
          tag="Complementario"
          value={isScanned ? scanState.pendingReviewCount : "-"}
          subtext={pendingReviewSubtext}
          semanticColor={dpColors.statusInfo}
          icon={<Info20Filled />}
          clickable={isScanned}
          onClick={isScanned ? () => navigateToHardware("needs_review") : undefined}
          ariaLabel="Ver dispositivos que requieren revisión en Mi PC"
        />
      </div>
    </section>
  );
};
