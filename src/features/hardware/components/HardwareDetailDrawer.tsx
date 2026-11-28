import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { ShieldCheckmark20Filled, Warning20Filled } from "@fluentui/react-icons";
import { HardwareDevice } from "../../../shared/types/hardware.types";
import { DetailDrawer } from "../../../shared/components/overlays/DetailDrawer";
import { StatusBadge } from "../../../shared/components/data-display/StatusBadge";
import { TechnicalCode } from "../../../shared/components/data-display/TechnicalCode";
import { dpColors } from "../../../shared/theme/tokens";

interface HardwareDetailDrawerProps {
  device: HardwareDevice | null;
  onClose: () => void;
}

const useStyles = makeStyles({
  section: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("8px"),
    ...shorthands.padding("12px", "0"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
  },
  sectionTitle: {
    fontSize: "12px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  fieldGrid: {
    display: "grid",
    gridTemplateColumns: "130px 1fr",
    ...shorthands.gap("8px"),
    fontSize: "13px",
  },
  fieldLabel: {
    color: dpColors.textMuted,
  },
  fieldValue: {
    color: dpColors.textPrimary,
    fontWeight: 500,
    wordBreak: "break-word",
  },
  codeList: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
  },
  dataOriginBox: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    ...shorthands.borderRadius("6px"),
    ...shorthands.padding("8px", "12px"),
    fontSize: "12px",
    color: dpColors.textSecondary,
  },
});

export const HardwareDetailDrawer: React.FC<HardwareDetailDrawerProps> = ({
  device,
  onClose,
}) => {
  const styles = useStyles();

  if (!device) return null;

  return (
    <DetailDrawer
      open={Boolean(device)}
      onClose={onClose}
      title={device.name}
      subtitle={`Categoría: ${device.category.toUpperCase()} • Fabricante: ${device.manufacturer}`}
    >
      <div className={styles.dataOriginBox}>
        {device.isVerifiedBySystem ? (
          <>
            <ShieldCheckmark20Filled style={{ color: dpColors.statusSuccess }} />
            <span>Dato verificado directamente por el sistema operativo Windows (SetupAPI).</span>
          </>
        ) : (
          <>
            <Warning20Filled style={{ color: dpColors.statusWarning }} />
            <span>Dato mapeado mediante identificación de vendedor PCI-SIG / USB.org.</span>
          </>
        )}
      </div>

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Identificación del Dispositivo</span>
        <div className={styles.fieldGrid}>
          <span className={styles.fieldLabel}>Nombre:</span>
          <span className={styles.fieldValue}>{device.name}</span>
          <span className={styles.fieldLabel}>Fabricante:</span>
          <span className={styles.fieldValue}>{device.manufacturer}</span>
          {device.model && (
            <>
              <span className={styles.fieldLabel}>Modelo:</span>
              <span className={styles.fieldValue}>{device.model}</span>
            </>
          )}
          <span className={styles.fieldLabel}>Tipo de Bus:</span>
          <span className={styles.fieldValue}>
            <StatusBadge
              type={device.deviceType === "physical" ? "neutral" : "info"}
              label={device.deviceType.toUpperCase()}
            />
          </span>
          {device.location && (
            <>
              <span className={styles.fieldLabel}>Ubicación:</span>
              <span className={styles.fieldValue}>{device.location}</span>
            </>
          )}
        </div>
      </div>

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Device Instance Path</span>
        <TechnicalCode
          value={device.deviceInstanceId}
          label="Copiar Device Instance ID"
          truncate={false}
        />
      </div>

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Hardware IDs (Cadenas PnP)</span>
        <div className={styles.codeList}>
          {device.hardwareIds && device.hardwareIds.length > 0 ? (
            device.hardwareIds.map((id, index) => (
              <TechnicalCode key={index} value={id} label="Copiar Hardware ID" truncate={false} />
            ))
          ) : (
            <span style={{ fontSize: "12px", color: dpColors.textMuted }}>
              No se registraron Hardware IDs específicos.
            </span>
          )}
        </div>
      </div>

      {device.compatibleIds && device.compatibleIds.length > 0 && (
        <div className={styles.section}>
          <span className={styles.sectionTitle}>Compatible IDs</span>
          <div className={styles.codeList}>
            {device.compatibleIds.map((id, index) => (
              <TechnicalCode key={index} value={id} label="Copiar Compatible ID" truncate={false} />
            ))}
          </div>
        </div>
      )}

      <div className={styles.section}>
        <span className={styles.sectionTitle}>Controlador Asociado</span>
        <div className={styles.fieldGrid}>
          <span className={styles.fieldLabel}>Estado Driver:</span>
          <span className={styles.fieldValue}>
            <StatusBadge
              type={device.hasDriver ? "success" : "warning"}
              label={device.hasDriver ? "Instalado y activo" : "No asignado (Code 28)"}
            />
          </span>
          {device.driverVersion && (
            <>
              <span className={styles.fieldLabel}>Versión:</span>
              <span className={styles.fieldValue}>{device.driverVersion}</span>
            </>
          )}
          {device.driverDate && (
            <>
              <span className={styles.fieldLabel}>Fecha:</span>
              <span className={styles.fieldValue}>{device.driverDate}</span>
            </>
          )}
          {device.driverProvider && (
            <>
              <span className={styles.fieldLabel}>Proveedor:</span>
              <span className={styles.fieldValue}>{device.driverProvider}</span>
            </>
          )}
          {device.errorCode !== undefined && (
            <>
              <span className={styles.fieldLabel}>Código de Error:</span>
              <span className={styles.fieldValue} style={{ color: dpColors.statusError }}>
                Código {device.errorCode}
              </span>
            </>
          )}
        </div>
      </div>
    </DetailDrawer>
  );
};
