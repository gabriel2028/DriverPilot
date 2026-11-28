import React, { useState } from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import {
  ShieldCheckmark20Filled,
  Warning20Filled,
  Open20Regular,
  Copy20Regular,
  Checkmark20Regular,
  Info20Regular,
} from "@fluentui/react-icons";
import {
  HardwareDevice,
  PNP_STATUS_LABELS,
  PnpStatus,
} from "../../../shared/types/hardware.types";
import { DetailDrawer } from "../../../shared/components/overlays/DetailDrawer";
import { StatusBadge } from "../../../shared/components/data-display/StatusBadge";
import { TechnicalCode } from "../../../shared/components/data-display/TechnicalCode";
import {
  getVendorSupport,
  getDiagnosticReport,
} from "../../../shared/utils/vendorSupport";
import { dpColors } from "../../../shared/theme/tokens";
import { openExternalUrl } from "../../../services/externalLinks";

interface HardwareDetailDrawerProps {
  device: HardwareDevice | null;
  onClose: () => void;
}

const useStyles = makeStyles({
  section: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("10px"),
    ...shorthands.padding("14px", "0"),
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
    gridTemplateColumns: "150px 1fr",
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
  fieldNA: {
    color: dpColors.textMuted,
    fontStyle: "italic",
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
    ...shorthands.padding("10px", "14px"),
    fontSize: "12px",
    color: dpColors.textSecondary,
    lineHeight: "18px",
  },
  diagBox: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("10px"),
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("14px", "16px"),
  },
  diagHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
    paddingBottom: "8px",
  },
  diagCode: {
    fontSize: "12px",
    fontFamily: '"Cascadia Code", monospace',
    color: dpColors.accentPrimary,
    fontWeight: 600,
  },
  diagTitle: {
    fontSize: "14px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  diagPoint: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("3px"),
    fontSize: "12px",
  },
  diagPointLabel: {
    fontWeight: 600,
    color: dpColors.accentPrimary,
    fontSize: "11px",
    textTransform: "uppercase",
    letterSpacing: "0.3px",
  },
  diagPointText: {
    color: dpColors.textSecondary,
    lineHeight: "18px",
  },
  vendorBox: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("8px"),
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("12px", "14px"),
    fontSize: "12px",
  },
  vendorHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    fontWeight: 600,
    fontSize: "13px",
    color: dpColors.textPrimary,
  },
  vendorNote: {
    color: dpColors.textSecondary,
    lineHeight: "17px",
  },
  updatePolicyCard: {
    backgroundColor: "rgba(0, 240, 255, 0.04)",
    ...shorthands.border("1px", "solid", "rgba(0, 240, 255, 0.15)"),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("12px", "14px"),
    fontSize: "12px",
    color: dpColors.textSecondary,
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("6px"),
  },
  updatePolicyTitle: {
    fontWeight: 600,
    color: dpColors.accentPrimary,
    fontSize: "12px",
  },
  actionsSection: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("8px"),
    ...shorthands.padding("14px", "0"),
  },
  actionBtn: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    ...shorthands.padding("10px", "14px"),
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("6px"),
    backgroundColor: dpColors.surfaceCard,
    color: dpColors.textPrimary,
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
    textAlign: "left",
    transition: "background-color 0.15s, border-color 0.15s, color 0.15s",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.accentPrimary),
      color: dpColors.accentPrimary,
    },
  },
  actionBtnPrimary: {
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    ...shorthands.borderColor(dpColors.accentPrimary),
    fontWeight: 600,
  },
});

function getStatusBadge(pnpStatus: PnpStatus): {
  type: "success" | "warning" | "error" | "neutral" | "info";
  label: string;
} {
  switch (pnpStatus) {
    case "ok":
      return { type: "success", label: "Funcionando correctamente" };
    case "disabled":
      return { type: "info", label: "Deshabilitado" };
    case "driver_not_installed":
      return { type: "error", label: "Controlador no instalado" };
    case "not_configured":
      return { type: "error", label: "Sin controlador asignado" };
    case "driver_failed_start":
      return { type: "warning", label: "Error al iniciar" };
    case "failed_post_start":
      return { type: "warning", label: "Fallo posterior" };
    default:
      return { type: "warning", label: "Problema desconocido" };
  }
}

const NA = ({ styles }: { styles: ReturnType<typeof useStyles> }) => (
  <span className={styles.fieldNA}>No disponible</span>
);

export const HardwareDetailDrawer: React.FC<HardwareDetailDrawerProps> = ({
  device,
  onClose,
}) => {
  const styles = useStyles();
  const [copiedHwIds, setCopiedHwIds] = useState(false);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  if (!device) return null;

  const pnpStatus = device.pnpStatus;
  const statusBadge = getStatusBadge(pnpStatus);
  const vendor = getVendorSupport(device);
  const diag = getDiagnosticReport(device);

  const openUrl = async (url?: string) => {
    if (!url) {
      setActionMessage("No hay una fuente oficial identificada para este fabricante.");
      return;
    }
    setActionBusy(true);
    setActionMessage(null);
    try {
      await openExternalUrl(url);
      setActionMessage("Se abrió el enlace oficial en el navegador predeterminado.");
    } catch (error) {
      setActionMessage(`No se pudo abrir el enlace: ${String(error)}`);
    } finally {
      setActionBusy(false);
    }
  };

  const copyHardwareIds = async () => {
    const ids = [...(device.hardwareIds || []), ...(device.compatibleIds || [])];
    if (ids.length > 0) {
      try {
        await navigator.clipboard.writeText(ids.join("\n"));
        setCopiedHwIds(true);
        setActionMessage("Hardware IDs y Compatible IDs copiados.");
        setTimeout(() => setCopiedHwIds(false), 2000);
      } catch (error) {
        setActionMessage(`No se pudieron copiar los identificadores: ${String(error)}`);
      }
    } else {
      setActionMessage("Este dispositivo no informa identificadores para copiar.");
    }
  };

  return (
    <DetailDrawer
      open={Boolean(device)}
      onClose={onClose}
      title={device.name}
      subtitle={`${device.category.toUpperCase()} • ${device.deviceType.toUpperCase()} • ${device.manufacturer || "Fabricante no reportado"}`}
    >
      {/* Origen de los datos */}
      <div className={styles.dataOriginBox}>
        {device.isVerifiedBySystem ? (
          <>
            <ShieldCheckmark20Filled style={{ color: dpColors.statusSuccess, flexShrink: 0 }} />
            <span>Datos auditados directamente desde Windows Configuration Manager (SetupAPI / CfgMgr32).</span>
          </>
        ) : (
          <>
            <Warning20Filled style={{ color: dpColors.statusWarning, flexShrink: 0 }} />
            <span>Datos parciales obtenidos desde el bus. Se recomienda contrastar con el fabricante oficial.</span>
          </>
        )}
      </div>

      {/* ── 1. IDENTIFICACIÓN ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>1. Identificación del Dispositivo</span>
        <div className={styles.fieldGrid}>
          <span className={styles.fieldLabel}>Nombre:</span>
          <span className={styles.fieldValue}>{device.name}</span>

          <span className={styles.fieldLabel}>Fabricante:</span>
          <span className={styles.fieldValue}>
            {device.manufacturer || <NA styles={styles} />}
          </span>

          <span className={styles.fieldLabel}>Categoría:</span>
          <span className={styles.fieldValue}>{device.category.toUpperCase()}</span>

          <span className={styles.fieldLabel}>Modelo:</span>
          <span className={styles.fieldValue}>
            {device.model || <NA styles={styles} />}
          </span>

          <span className={styles.fieldLabel}>Clasificación:</span>
          <span className={styles.fieldValue}>{device.deviceType.toUpperCase()}</span>

          {device.location && (
            <>
              <span className={styles.fieldLabel}>Ubicación en Bus:</span>
              <span className={styles.fieldValue}>{device.location}</span>
            </>
          )}
        </div>
      </div>

      {/* ── 2. ESTADO ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>2. Estado Operativo</span>
        <div className={styles.fieldGrid}>
          <span className={styles.fieldLabel}>Estado PnP:</span>
          <span className={styles.fieldValue}>
            <StatusBadge type={statusBadge.type} label={statusBadge.label} />
          </span>

          <span className={styles.fieldLabel}>Código de Problema:</span>
          <span className={styles.fieldValue}>
            {device.errorCode !== undefined ? (
              <span style={{ color: dpColors.statusError, fontWeight: 600 }}>
                Código {device.errorCode} ({PNP_STATUS_LABELS[pnpStatus]})
              </span>
            ) : (
              <span style={{ color: dpColors.statusSuccess }}>Código 0 (Operativo / Sin error)</span>
            )}
          </span>

          <span className={styles.fieldLabel}>Descripción Real:</span>
          <span className={styles.fieldValue}>{device.statusDescription}</span>

          <span className={styles.fieldLabel}>Funcionamiento:</span>
          <span className={styles.fieldValue}>
            {pnpStatus === "ok"
              ? "Operativo en el sistema"
              : pnpStatus === "disabled"
              ? "Deshabilitado manualmente"
              : pnpStatus === "driver_not_installed" || pnpStatus === "not_configured"
              ? "Inactivo por falta de controlador"
              : "Detenido por fallo de inicio o ejecución"}
          </span>
        </div>
      </div>

      {/* ── 3. DIAGNÓSTICO EN 5 PUNTOS ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>3. Diagnóstico del Sistema</span>
        <div className={styles.diagBox}>
          <div className={styles.diagHeader}>
            <span className={styles.diagTitle}>{diag.title}</span>
            <span className={styles.diagCode}>{diag.errorCodeText}</span>
          </div>

          <div className={styles.diagPoint}>
            <span className={styles.diagPointLabel}>1. Qué sucede</span>
            <span className={styles.diagPointText}>{diag.whatHappens}</span>
          </div>

          <div className={styles.diagPoint}>
            <span className={styles.diagPointLabel}>2. Qué significa</span>
            <span className={styles.diagPointText}>{diag.whatItMeans}</span>
          </div>

          <div className={styles.diagPoint}>
            <span className={styles.diagPointLabel}>3. Qué se ha comprobado</span>
            <span className={styles.diagPointText}>{diag.whatIsVerified}</span>
          </div>

          <div className={styles.diagPoint}>
            <span className={styles.diagPointLabel}>4. Acción que puede realizar el usuario</span>
            <span className={styles.diagPointText}>{diag.userAction}</span>
          </div>

          <div className={styles.diagPoint}>
            <span className={styles.diagPointLabel}>5. Qué información todavía no está disponible</span>
            <span className={styles.diagPointText}>{diag.missingInfo}</span>
          </div>
        </div>
      </div>

      {/* ── 4. CONTROLADOR ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>4. Información del Controlador</span>
        <div className={styles.fieldGrid}>
          <span className={styles.fieldLabel}>Asociación:</span>
          <span className={styles.fieldValue}>
            <StatusBadge
              type={device.hasDriver ? "success" : "error"}
              label={device.hasDriver ? "Controlador asociado" : "Sin controlador"}
            />
          </span>

          <span className={styles.fieldLabel}>Proveedor:</span>
          <span className={styles.fieldValue}>
            {device.driverProvider || <NA styles={styles} />}
          </span>

          <span className={styles.fieldLabel}>Versión Instalada:</span>
          <span className={styles.fieldValue}>
            {device.driverVersion || <NA styles={styles} />}
          </span>

          <span className={styles.fieldLabel}>Fecha de Compilación:</span>
          <span className={styles.fieldValue}>
            {device.driverDate || <NA styles={styles} />}
          </span>

          <span className={styles.fieldLabel}>Firma Digital:</span>
          <span className={styles.fieldValue}>
            {device.isVerifiedBySystem ? (
              <span style={{ color: dpColors.statusSuccess }}>Firma WHQL / Sistema válida</span>
            ) : (
              <span style={{ color: dpColors.statusWarning }}>Firma de Proveedor / Pendiente de verificación</span>
            )}
          </span>
        </div>
      </div>

      {/* ── 5. FUENTE OFICIAL DEL FABRICANTE ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>5. Soporte Oficial del Fabricante</span>
        <div className={styles.vendorBox}>
          <div className={styles.vendorHeader}>
            <span>{vendor.vendorName}</span>
            <StatusBadge
              type={vendor.isRecognized ? "info" : "neutral"}
              label={vendor.isRecognized ? "OFICIAL" : "CONSULTA PÚBLICA"}
            />
          </div>
          <span className={styles.vendorNote}>{vendor.note}</span>
          <div>
            <span style={{ fontWeight: 600, fontSize: "11px", color: dpColors.textMuted }}>
              Requisitos de verificación de compatibilidad:
            </span>
            <ul style={{ margin: "4px 0 0 16px", padding: 0, color: dpColors.textSecondary }}>
              {vendor.verificationRequirements.map((req, i) => (
                <li key={i}>{req}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* ── 6. FLUJO DE ACTUALIZACIÓN OFICIAL (VERIFICACIÓN) ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>6. Flujo de Actualización Oficial</span>
        <div className={styles.updatePolicyCard}>
          <span className={styles.updatePolicyTitle}>Política de Integridad y Seguridad</span>
          <span>
            • <strong>No se utilizan Windows Update ni intermediarios de terceros</strong>.
          </span>
          <span>
            • Un controlador no se cataloga como desactualizado solo por su antigüedad. Para ofrecer una actualización es indispensable contrastarlo contra una versión oficial firmada y compatible con Windows 11.
          </span>
          <span>
            • Estado actual: <em>Comparación de catálogo oficial pendiente de integración de API para este componente. No se permiten instalaciones automáticas sin consentimiento expreso.</em>
          </span>
        </div>
      </div>

      {/* ── 7. IDENTIFICADORES PNP ── */}
      <div className={styles.section}>
        <span className={styles.sectionTitle}>7. Identificadores PnP (Device Path & Hardware IDs)</span>
        <div className={styles.fieldGrid} style={{ marginBottom: "6px" }}>
          <span className={styles.fieldLabel}>Instance Path:</span>
          <div className={styles.fieldValue}>
            <TechnicalCode
              value={device.deviceInstanceId}
              label="Copiar Device Instance ID"
              truncate={false}
            />
          </div>
        </div>

        <span className={styles.fieldLabel} style={{ fontSize: "12px", marginTop: "4px" }}>
          Hardware IDs (orden de especificidad):
        </span>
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

        {device.compatibleIds && device.compatibleIds.length > 0 && (
          <>
            <span className={styles.fieldLabel} style={{ fontSize: "12px", marginTop: "8px" }}>
              Compatible IDs:
            </span>
            <div className={styles.codeList}>
              {device.compatibleIds.map((id, index) => (
                <TechnicalCode key={index} value={id} label="Copiar Compatible ID" truncate={false} />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── 8. ACCIONES CONTEXTUALES REALES ── */}
      <div className={styles.actionsSection}>
        <span className={styles.sectionTitle}>8. Acciones Contextuales</span>

        {/* Acciones para Sin Controlador (Código 1 o 28) */}
        {(pnpStatus === "driver_not_installed" || pnpStatus === "not_configured") && (
          <>
            <button disabled={actionBusy} className={`${styles.actionBtn} ${styles.actionBtnPrimary}`} onClick={copyHardwareIds}>
              {copiedHwIds ? <Checkmark20Regular style={{ color: dpColors.statusSuccess }} /> : <Copy20Regular />}
              {copiedHwIds ? "¡Hardware IDs copiados al portapapeles!" : "Copiar todos los Hardware IDs"}
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(vendor.supportUrl)}>
              <Open20Regular />
              Consultar soporte oficial de {vendor.vendorName}
            </button>
          </>
        )}

        {/* Acciones para Deshabilitado (Código 22) */}
        {pnpStatus === "disabled" && (
          <>
            <button
              className={styles.actionBtn}
              disabled={actionBusy}
              onClick={() => void openUrl("https://support.microsoft.com/windows/open-device-manager-a7f2db46-faaf-24f0-8b7b-9e4a6032fc8c")}
            >
              <Open20Regular />
              Cómo habilitar en Administrador de dispositivos (Guía oficial Microsoft)
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(vendor.supportUrl)}>
              <Info20Regular />
              Consultar documentación oficial de {vendor.vendorName}
            </button>
          </>
        )}

        {/* Acciones para Error al iniciar o posterior (Código 10 o 43) */}
        {(pnpStatus === "driver_failed_start" || pnpStatus === "failed_post_start") && (
          <>
            <button
              className={styles.actionBtn}
              disabled={actionBusy}
              onClick={() => void openUrl(`https://support.microsoft.com/search/results?query=error+code+${device.errorCode}+device+manager`)}
            >
              <Open20Regular />
              Consultar solución técnica oficial de Microsoft para Código {device.errorCode}
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(vendor.supportUrl)}>
              <Open20Regular />
              Consultar soporte del fabricante ({vendor.vendorName})
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={copyHardwareIds}>
              {copiedHwIds ? <Checkmark20Regular style={{ color: dpColors.statusSuccess }} /> : <Copy20Regular />}
              Copiar Hardware IDs para soporte técnico
            </button>
          </>
        )}

        {/* Acciones para Funcionando Correctamente (Código 0 / OK) */}
        {pnpStatus === "ok" && (
          <>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(vendor.supportUrl)}>
              <Open20Regular />
              Consultar portal oficial de {vendor.vendorName}
            </button>
            <button
              className={styles.actionBtn}
              disabled={actionBusy}
              onClick={() => void openUrl("https://support.microsoft.com/windows/open-device-manager-a7f2db46-faaf-24f0-8b7b-9e4a6032fc8c")}
            >
              <Open20Regular />
              Documentación del Administrador de dispositivos de Windows
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={copyHardwareIds}>
              {copiedHwIds ? <Checkmark20Regular style={{ color: dpColors.statusSuccess }} /> : <Copy20Regular />}
              {copiedHwIds ? "¡Hardware IDs copiados!" : "Copiar Hardware IDs del componente"}
            </button>
          </>
        )}
        {!["driver_not_installed", "not_configured", "disabled", "driver_failed_start", "failed_post_start", "ok"].includes(pnpStatus) && (
          <>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(`https://support.microsoft.com/search/results?query=device+manager+error+code+${device.errorCode ?? "unknown"}`)}>
              <Open20Regular /> Consultar documentación de Microsoft
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={() => void openUrl(vendor.supportUrl)}>
              <Open20Regular /> Consultar soporte del fabricante
            </button>
            <button disabled={actionBusy} className={styles.actionBtn} onClick={copyHardwareIds}>
              <Copy20Regular /> Copiar identificadores
            </button>
          </>
        )}
        {actionMessage && <span role="status" aria-live="polite">{actionMessage}</span>}
      </div>
    </DetailDrawer>
  );
};
