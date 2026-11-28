import React from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import { Desktop24Regular, Search24Regular, Open20Regular } from "@fluentui/react-icons";
import { HardwareDevice, PNP_STATUS_LABELS } from "../../../shared/types/hardware.types";
import { EmptyState } from "../../../shared/components/feedback/EmptyState";
import { StatusBadge } from "../../../shared/components/data-display/StatusBadge";
import { TechnicalCode } from "../../../shared/components/data-display/TechnicalCode";
import { useScan } from "../../../app/providers/ScanContext";
import { dpColors } from "../../../shared/theme/tokens";

interface HardwareDeviceListProps {
  devices: HardwareDevice[];
  onSelectDevice: (device: HardwareDevice) => void;
  isFiltered: boolean;
  onClearFilters: () => void;
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("10px"),
    marginTop: "16px",
  },
  deviceCard: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("14px", "16px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("10px"),
    cursor: "pointer",
    transition: "border-color 0.15s, background-color 0.15s",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.borderHover),
    },
    ":focus-visible": {
      outlineWidth: "2px",
      outlineStyle: "solid",
      outlineColor: dpColors.accentPrimary,
    },
  },
  headerRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  titleGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("10px"),
  },
  deviceName: {
    fontSize: "14px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  metaRow: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("16px"),
    fontSize: "12px",
    color: dpColors.textSecondary,
    flexWrap: "wrap",
  },
  actionRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("10px"),
    marginTop: "2px",
    flexWrap: "wrap",
  },
  codeRow: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    maxWidth: "100%",
    flexGrow: 1,
  },
  viewDetailBtn: {
    color: dpColors.accentPrimary,
    fontWeight: 600,
    fontSize: "12px",
    ":hover": {
      color: dpColors.accentPrimaryHover,
      backgroundColor: "rgba(0, 240, 255, 0.08)",
    },
  },
});

/** Devuelve el tipo y la etiqueta de badge según el estado PnP real del dispositivo. */
function getDriverBadge(device: HardwareDevice): {
  type: "success" | "warning" | "error" | "neutral" | "info";
  label: string;
} {
  switch (device.pnpStatus) {
    case "ok":
      return { type: "success", label: "DRIVER ACTIVO" };
    case "disabled":
      return { type: "info", label: "DESHABILITADO" };
    case "driver_not_installed":
      return { type: "error", label: "SIN CONTROLADOR" };
    case "not_configured":
      return { type: "error", label: "NO CONFIGURADO" };
    case "driver_failed_start":
      return { type: "warning", label: "ERROR DE INICIO" };
    case "failed_post_start":
      return { type: "warning", label: "FALLO POSTERIOR" };
    default:
      return { type: "warning", label: "PROBLEMA DESCONOCIDO" };
  }
}

export const HardwareDeviceList: React.FC<HardwareDeviceListProps> = ({
  devices,
  onSelectDevice,
  isFiltered,
  onClearFilters,
}) => {
  const styles = useStyles();
  const { requestScan } = useScan();

  if (devices.length === 0) {
    if (isFiltered) {
      return (
        <EmptyState
          icon={<Search24Regular />}
          title="No se encontraron dispositivos"
          description="Ningún componente coincide con los filtros aplicados o el término de búsqueda ingresado."
          actionLabel="Restablecer filtros"
          onAction={onClearFilters}
        />
      );
    }

    return (
      <EmptyState
        icon={<Desktop24Regular />}
        title="Todavía no se realizó un análisis de hardware"
        description="El inventario detallado de dispositivos físicos, buses PCIe, controladores y dispositivos desconocidos se generará cuando se inicie la detección nativa."
        technicalHint="Enumeración nativa: SetupAPI / CfgMgr32 / PnP Registry"
        actionLabel="Analizar mi PC"
        onAction={requestScan}
      />
    );
  }

  return (
    <div className={styles.container} role="list" aria-label="Lista de dispositivos de hardware">
      {devices.map((device) => {
        const driverBadge = getDriverBadge(device);
        return (
          <div
            key={device.id}
            className={styles.deviceCard}
            onClick={() => onSelectDevice(device)}
            role="listitem"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectDevice(device);
              }
            }}
          >
            <div className={styles.headerRow}>
              <div className={styles.titleGroup}>
                <span className={styles.deviceName}>{device.name}</span>
                <StatusBadge
                  type={
                    device.deviceType === "physical"
                      ? "neutral"
                      : device.deviceType === "unknown"
                      ? "error"
                      : "info"
                  }
                  label={device.deviceType.toUpperCase()}
                />
              </div>
              <StatusBadge type={driverBadge.type} label={driverBadge.label} />
            </div>

            <div className={styles.metaRow}>
              <span>Fabricante: {device.manufacturer || "—"}</span>
              {device.location && <span>Ubicación: {device.location}</span>}
              {device.driverVersion && <span>Driver: {device.driverVersion}</span>}
              {device.errorCode !== undefined && (
                <span style={{ color: dpColors.statusError }}>
                  {PNP_STATUS_LABELS[device.pnpStatus]}
                </span>
              )}
            </div>

            <div className={styles.actionRow}>
              {device.hardwareIds && device.hardwareIds.length > 0 ? (
                <div className={styles.codeRow} onClick={(e) => e.stopPropagation()}>
                  <TechnicalCode
                    value={device.hardwareIds[0]}
                    label="Copiar Hardware ID primario"
                  />
                </div>
              ) : (
                <div />
              )}

              {/* Acción explícita visible "Ver detalles" para no depender de adivinar */}
              <Button
                appearance="subtle"
                size="small"
                icon={<Open20Regular />}
                className={styles.viewDetailBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDevice(device);
                }}
                aria-label={`Ver detalles de ${device.name}`}
              >
                Ver detalles
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
