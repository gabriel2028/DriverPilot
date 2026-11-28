import React from "react";
import { makeStyles, shorthands, Button, Spinner } from "@fluentui/react-components";
import { Search20Filled, Info20Filled, CheckmarkCircle20Filled, Warning20Filled, ErrorCircle20Filled } from "@fluentui/react-icons";
import { useScan } from "../../../app/providers/ScanContext";
import { ConfirmDialog } from "../overlays/ConfirmDialog";
import { dpColors } from "../../theme/tokens";

const useStyles = makeStyles({
  bar: {
    height: "72px",
    minHeight: "72px",
    maxHeight: "72px",
    backgroundColor: dpColors.bgSecondary,
    ...shorthands.borderTop("1px", "solid", dpColors.borderSubtle),
    ...shorthands.padding("0", "24px"),
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    zIndex: 20,
    flexShrink: 0,
    boxShadow: "0 -2px 10px rgba(0, 0, 0, 0.3)",
  },
  leftGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("12px"),
  },
  statusIconWrapper: {
    width: "36px",
    height: "36px",
    ...shorthands.borderRadius("8px"),
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
  },
  statusTextGroup: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("2px"),
  },
  statusTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  statusSubtitle: {
    fontSize: "12px",
    color: dpColors.textSecondary,
  },
  scanButton: {
    backgroundColor: dpColors.accentPrimary,
    color: "#0B0D10",
    fontWeight: 600,
    fontSize: "14px",
    height: "44px",
    ...shorthands.padding("0", "24px"),
    ...shorthands.borderRadius("8px"),
    transition: "background-color 0.15s ease, transform 0.1s ease",
    ":hover": {
      backgroundColor: dpColors.accentPrimaryHover,
      color: "#0B0D10",
    },
    ":active": {
      backgroundColor: dpColors.accentPrimaryActive,
      color: "#0B0D10",
      transform: "scale(0.98)",
    },
  },
  scanButtonDisabled: {
    opacity: 0.7,
    cursor: "not-allowed",
  },
  dialogNotice: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
    fontSize: "14px",
    lineHeight: "22px",
    color: dpColors.textSecondary,
  },
  techPill: {
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.padding("8px", "12px"),
    ...shorthands.borderRadius("6px"),
    fontFamily: '"Cascadia Code", monospace',
    fontSize: "12px",
    color: dpColors.accentPrimary,
  },
});

export const FixedActionBar: React.FC = () => {
  const styles = useStyles();
  const { scanState, requestScan, isScanInfoDialogOpen, closeScanInfoDialog } = useScan();

  const isScanning = scanState.status === "scanning";
  const isCompleted = scanState.status === "completed";
  const isPartial = scanState.status === "partial";
  const isError = scanState.status === "error";

  let statusIcon = <Info20Filled />;
  let titleText = "Listo para auditar hardware y controladores";
  let subtitleText = "Análisis seguro bajo demanda • Sin instalaciones automáticas ni telemetría invasiva";
  let buttonLabel = "Analizar mi PC";

  if (isScanning) {
    statusIcon = <Spinner size="tiny" />;
    titleText = "Analizando hardware de Windows...";
    subtitleText = scanState.stepMessage || "Consultando SetupAPI, CPUID y SMBIOS...";
    buttonLabel = "Analizando...";
  } else if (isCompleted) {
    statusIcon = <CheckmarkCircle20Filled style={{ color: dpColors.statusSuccess }} />;
    titleText = `Auditoría completada (${scanState.devicesAuditedCount} dispositivos detectados)`;
    subtitleText = scanState.lastScanDate
      ? `Último análisis: ${scanState.lastScanDate.toLocaleDateString()} a las ${scanState.lastScanDate.toLocaleTimeString()}`
      : "Análisis finalizado exitosamente";
    buttonLabel = "Volver a analizar";
  } else if (isPartial) {
    statusIcon = <Warning20Filled style={{ color: dpColors.statusWarning }} />;
    titleText = `Auditoría completada con advertencias (${scanState.devicesAuditedCount} dispositivos)`;
    subtitleText = scanState.lastScanDate
      ? `Último análisis: ${scanState.lastScanDate.toLocaleTimeString()} (${scanState.partialErrors.length} fuentes con advertencia)`
      : scanState.stepMessage || "Completado parcialmente";
    buttonLabel = "Volver a analizar";
  } else if (isError) {
    statusIcon = <ErrorCircle20Filled style={{ color: dpColors.statusError }} />;
    titleText = "Fallo durante la detección de hardware";
    subtitleText = scanState.errorMessage || "No se pudo consultar la API de Windows.";
    buttonLabel = "Reintentar análisis";
  }

  return (
    <>
      <footer className={styles.bar} role="region" aria-label="Barra de acciones del sistema">
        <div className={styles.leftGroup}>
          <div className={styles.statusIconWrapper} aria-hidden="true">
            {statusIcon}
          </div>
          <div className={styles.statusTextGroup}>
            <span className={styles.statusTitle}>{titleText}</span>
            <span className={styles.statusSubtitle}>{subtitleText}</span>
          </div>
        </div>

        <div>
          <Button
            appearance="primary"
            size="large"
            className={`${styles.scanButton} ${isScanning ? styles.scanButtonDisabled : ""}`}
            icon={isScanning ? <Spinner size="tiny" /> : <Search20Filled />}
            onClick={requestScan}
            disabled={isScanning}
            aria-label={buttonLabel}
          >
            {buttonLabel}
          </Button>
        </div>
      </footer>

      <ConfirmDialog
        open={isScanInfoDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeScanInfoDialog();
        }}
        title="Detección de Hardware"
        confirmLabel="Entendido"
        onConfirm={closeScanInfoDialog}
      >
        <div className={styles.dialogNotice}>
          <p>
            Detección real de hardware de Windows mediante APIs nativas de solo lectura
            (SetupAPI, Configuration Manager, CPUID y SMBIOS).
          </p>
          <div className={styles.techPill}>
            Comando nativo: presentation::commands::scan_hardware
          </div>
        </div>
      </ConfirmDialog>
    </>
  );
};
