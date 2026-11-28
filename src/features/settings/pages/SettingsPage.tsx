import React, { useState } from "react";
import {
  makeStyles,
  shorthands,
  Switch,
  Input,
  Button,
} from "@fluentui/react-components";
import { FolderOpen20Regular, Info20Regular } from "@fluentui/react-icons";
import { SettingsSection } from "../components/SettingsSection";
import { dpColors } from "../../../shared/theme/tokens";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    ...shorthands.gap("20px"),
    paddingBottom: "32px",
  },
  settingRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("16px"),
    ...shorthands.padding("8px", "0"),
    ...shorthands.borderBottom("1px", "solid", "rgba(47, 54, 66, 0.4)"),
    ":last-child": {
      borderBottomWidth: 0,
    },
  },
  settingTextGroup: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("2px"),
    flexGrow: 1,
  },
  settingLabel: {
    fontSize: "14px",
    fontWeight: 500,
    color: dpColors.textPrimary,
  },
  settingDesc: {
    fontSize: "12px",
    color: dpColors.textSecondary,
    lineHeight: "18px",
  },
  settingHintBadge: {
    fontSize: "11px",
    fontWeight: 600,
    color: dpColors.accentPrimary,
    backgroundColor: dpColors.accentSubtle,
    ...shorthands.padding("2px", "6px"),
    ...shorthands.borderRadius("4px"),
    display: "inline-block",
    marginTop: "2px",
    width: "fit-content",
  },
  pathInputRow: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("10px"),
    marginTop: "8px",
    width: "100%",
  },
  pathInput: {
    flexGrow: 1,
    fontFamily: '"Cascadia Code", monospace',
    fontSize: "12px",
    backgroundColor: dpColors.surfaceSunken,
  },
  aboutBox: {
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    ...shorthands.borderRadius("8px"),
    ...shorthands.padding("14px", "16px"),
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("8px"),
    fontSize: "13px",
    color: dpColors.textSecondary,
    lineHeight: "20px",
  },
});

export const SettingsPage: React.FC = () => {
  const styles = useStyles();

  // Preferencias con estado funcional local
  const [startWithWindows, setStartWithWindows] = useState(false);
  const [minimizeToTray, setMinimizeToTray] = useState(false);
  const [includeVirtual, setIncludeVirtual] = useState(true);
  const [includeSoftware, setIncludeSoftware] = useState(false);
  const [requireWhql, setRequireWhql] = useState(true);
  const [telemetry, setTelemetry] = useState(false);
  const [createRestorePoint, setCreateRestorePoint] = useState(true);
  const [repoPath, setRepoPath] = useState("C:\\ProgramData\\DriverPilot\\DriversRepo");

  return (
    <div className={styles.container}>
      <SettingsSection
        title="General"
        description="Comportamiento del sistema, ciclo de vida de la aplicación y preferencias visuales."
      >
        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Iniciar DriverPilot con Windows</span>
            <span className={styles.settingDesc}>
              Ejecutar la aplicación al iniciar la sesión del usuario. No se crearán procesos residentes permanentes.
            </span>
            <span className={styles.settingHintBadge}>DESACTIVADO (Recomendado)</span>
          </div>
          <Switch
            checked={startWithWindows}
            onChange={(_, data) => setStartWithWindows(data.checked)}
            aria-label="Iniciar con Windows"
          />
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Minimizar a la bandeja del sistema al cerrar</span>
            <span className={styles.settingDesc}>
              Mantener la ventana oculta en lugar de terminar el proceso inmediatamente.
            </span>
          </div>
          <Switch
            checked={minimizeToTray}
            onChange={(_, data) => setMinimizeToTray(data.checked)}
            aria-label="Minimizar a la bandeja"
          />
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Tema visual de la interfaz</span>
            <span className={styles.settingDesc}>
              Paleta oscura de alto contraste optimizada para pantallas profesionales y estaciones de trabajo.
            </span>
            <span className={styles.settingHintBadge}>Oscuro Grafito (Fijo de ingeniería)</span>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Escaneo y Enumeración de Hardware"
        description="Parámetros de auditoría de componentes y llamadas de bajo nivel a Win32 / SetupAPI."
      >
        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Método de enumeración preferente</span>
            <span className={styles.settingDesc}>
              Utiliza SetupAPI nativo y CfgMgr32 para máxima velocidad y precisión sin depender de servicios WMI pesados.
            </span>
            <span className={styles.settingHintBadge}>SetupAPI Nativo (Win32)</span>
          </div>
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Incluir dispositivos virtuales y adaptadores VPN</span>
            <span className={styles.settingDesc}>
              Mostrar adaptadores de red creados por Hyper-V, WSL, VMware o emuladores de audio en "Mi PC".
            </span>
          </div>
          <Switch
            checked={includeVirtual}
            onChange={(_, data) => setIncludeVirtual(data.checked)}
            aria-label="Incluir dispositivos virtuales"
          />
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Incluir dispositivos de software del sistema</span>
            <span className={styles.settingDesc}>
              Mostrar dispositivos raíz enumerados por el kernel de Windows (ROOT\...).
            </span>
          </div>
          <Switch
            checked={includeSoftware}
            onChange={(_, data) => setIncludeSoftware(data.checked)}
            aria-label="Incluir dispositivos de software"
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Seguridad y Privacidad"
        description="Reglas estrictas de validación de firmas digitales, telemetría y protección del sistema."
      >
        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Validar firma digital obligatoria en paquetes</span>
            <span className={styles.settingDesc}>
              Requerir firma Authenticode válida o certificación WHQL de Microsoft antes de cualquier acción.
            </span>
            <span className={styles.settingHintBadge}>ACTIVADO (Estricto)</span>
          </div>
          <Switch
            checked={requireWhql}
            onChange={(_, data) => setRequireWhql(data.checked)}
            aria-label="Validar firma obligatoria"
          />
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Telemetría anónima o recolección de estadísticas</span>
            <span className={styles.settingDesc}>
              DriverPilot opera con soberanía total del usuario y no recopila datos de tu ordenador.
            </span>
            <span className={styles.settingHintBadge}>DESACTIVADO (Sin rastreo)</span>
          </div>
          <Switch
            checked={telemetry}
            onChange={(_, data) => setTelemetry(data.checked)}
            disabled
            aria-label="Telemetría deshabilitada"
          />
        </div>

        <div className={styles.settingRow}>
          <div className={styles.settingTextGroup}>
            <span className={styles.settingLabel}>Crear punto de restauración antes de aplicar cambios</span>
            <span className={styles.settingDesc}>
              Genera automáticamente un punto de restauración de Windows (System Restore) antes de instalar un paquete.
            </span>
          </div>
          <Switch
            checked={createRestorePoint}
            onChange={(_, data) => setCreateRestorePoint(data.checked)}
            aria-label="Crear punto de restauración"
          />
        </div>
      </SettingsSection>

      <SettingsSection
        title="Directorios de Trabajo"
        description="Ubicación local en disco para el almacenamiento de paquetes oficiales y respaldos."
      >
        <div>
          <span className={styles.settingLabel}>Ruta de descargas y respaldos de controladores:</span>
          <div className={styles.pathInputRow}>
            <Input
              className={styles.pathInput}
              value={repoPath}
              onChange={(_, data) => setRepoPath(data.value)}
              aria-label="Ruta de descargas"
            />
            <Button
              appearance="secondary"
              icon={<FolderOpen20Regular />}
              onClick={() => alert(`Directorio actual: ${repoPath}`)}
            >
              Examinar...
            </Button>
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Información de DriverPilot"
        description="Detalles de la versión, arquitectura y licencia."
      >
        <div className={styles.aboutBox}>
          <p>
            <strong>DriverPilot</strong> — Versión 0.1.0 (Desktop Edition)
          </p>
          <p>
            Construido con <strong>Tauri 2</strong>, <strong>React 19</strong>, <strong>TypeScript</strong> y{" "}
            <strong>Fluent UI 9</strong>. Arquitectura por Capas guiada por principios de Clean Architecture y
            Hexagonal Ports & Adapters.
          </p>
          <p style={{ display: "flex", alignItems: "center", gap: "6px", color: dpColors.accentPrimary }}>
            <Info20Regular />
            Herramienta libre de publicidad, sin suscripciones engañosas y sin instalaciones automáticas no autorizadas.
          </p>
        </div>
      </SettingsSection>
    </div>
  );
};
