import React from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import { Search20Filled, Info20Filled } from "@fluentui/react-icons";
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
  const { requestScan, isScanInfoDialogOpen, closeScanInfoDialog } = useScan();

  return (
    <>
      <footer className={styles.bar} role="region" aria-label="Barra de acciones del sistema">
        <div className={styles.leftGroup}>
          <div className={styles.statusIconWrapper} aria-hidden="true">
            <Info20Filled />
          </div>
          <div className={styles.statusTextGroup}>
            <span className={styles.statusTitle}>Listo para auditar hardware y controladores</span>
            <span className={styles.statusSubtitle}>
              Análisis seguro bajo demanda • Sin instalaciones automáticas ni telemetría invasiva
            </span>
          </div>
        </div>

        <div>
          <Button
            appearance="primary"
            size="large"
            className={styles.scanButton}
            icon={<Search20Filled />}
            onClick={requestScan}
            aria-label="Analizar mi PC"
          >
            Analizar mi PC
          </Button>
        </div>
      </footer>

      <ConfirmDialog
        open={isScanInfoDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeScanInfoDialog();
        }}
        title="Detección de Hardware — Estado de Integración"
        confirmLabel="Entendido"
        onConfirm={closeScanInfoDialog}
      >
        <div className={styles.dialogNotice}>
          <p>
            El módulo de detección y enumeración de hardware (<strong>ScanHardware</strong> vía SetupAPI y Win32)
            se encuentra actualmente en desarrollo en la capa nativa Rust de DriverPilot.
          </p>
          <div className={styles.techPill}>
            Backend: presentation::commands::scan_hardware (Pendiente de enlace)
          </div>
          <p>
            Siguiendo los principios de <strong>honestidad técnica y transparencia radical</strong> de DriverPilot,
            la aplicación no genera lecturas simuladas, no muestra métricas falsas ni ejecuta progreso ficticio.
          </p>
          <p>
            Podés recorrer todas las secciones de la interfaz para explorar la estructura visual, tablas y paneles
            diseñados para la visualización del inventario.
          </p>
        </div>
      </ConfirmDialog>
    </>
  );
};
