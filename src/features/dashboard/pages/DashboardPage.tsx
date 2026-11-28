import React, { useState } from "react";
import { makeStyles, shorthands, Button } from "@fluentui/react-components";
import {
  DeveloperBoard24Regular,
  Games24Regular,
  Storage24Regular,
  HardDrive24Regular,
  Router24Regular,
  Desktop24Regular,
  Warning20Filled,
  Open20Regular,
} from "@fluentui/react-icons";
import { QuickScanBanner } from "../components/QuickScanBanner";
import { DriverHealthCounters } from "../components/DriverHealthCounters";
import { HardwareSummaryCard } from "../components/HardwareSummaryCard";
import { HardwareDetailDrawer } from "../../hardware/components/HardwareDetailDrawer";
import { useScan } from "../../../app/providers/ScanContext";
import { useNavigation } from "../../../app/navigation/navigationContext";
import { HardwareDevice } from "../../../shared/types/hardware.types";
import { dpColors } from "../../../shared/theme/tokens";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
  },
  sectionTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginBottom: "12px",
  },
  hardwareGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
    ...shorthands.gap("16px"),
  },
  issuesCallout: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
    backgroundColor: "rgba(234, 179, 8, 0.1)",
    ...shorthands.border("1px", "solid", "rgba(234, 179, 8, 0.3)"),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("12px", "18px"),
    marginBottom: "20px",
  },
  issuesHeader: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("10px"),
  },
  issuesTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: dpColors.textPrimary,
  },
  issuesActions: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
  },
});

export const DashboardPage: React.FC = () => {
  const styles = useStyles();
  const { scanState } = useScan();
  const { navigateToHardware } = useNavigation();

  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);

  const isScanned = scanState.lastScanDate !== null;

  // Dispositivos que requieren atención (con problemas o sin controlador)
  const issuesDevices = scanState.devices.filter((d) => d.pnpStatus !== "ok");

  // CPU
  const cpuName = scanState.cpu?.brandName;
  const cpuSpecs = scanState.cpu
    ? [
        `Fabricante: ${scanState.cpu.vendor}`,
        `Núcleos físicos: ${scanState.cpu.physicalCores} | Hilos: ${scanState.cpu.logicalProcessors}`,
      ]
    : undefined;

  // Motherboard & BIOS
  const mbName =
    scanState.motherboard?.product ||
    scanState.motherboard?.systemName ||
    scanState.motherboard?.manufacturer;
  const mbSpecs = scanState.motherboard
    ? [
        `Fabricante: ${scanState.motherboard.manufacturer || scanState.motherboard.systemManufacturer || "No disponible"}`,
        `BIOS: ${scanState.bios?.vendor || "No disponible"} ${scanState.bios?.version ? `v${scanState.bios.version}` : ""}`.trim(),
        `Fecha BIOS: ${scanState.bios?.releaseDate || "No disponible"}`,
      ]
    : undefined;

  // GPU
  const gpuDevices = scanState.devices.filter((d) => d.category === "gpu");
  const primaryGpu = gpuDevices[0];
  const gpuName = primaryGpu?.name;
  const gpuSpecs = primaryGpu
    ? [
        `Fabricante: ${primaryGpu.manufacturer || "No disponible"}`,
        `Estado: ${primaryGpu.statusDescription}`,
        primaryGpu.driverVersion ? `Driver: v${primaryGpu.driverVersion}` : "Driver: Versión no reportada",
      ]
    : undefined;

  // RAM
  const ramGb = scanState.memory ? (scanState.memory.totalCapacityMb / 1024).toFixed(1) : undefined;
  const ramName = scanState.memory ? `${ramGb} GB Instalados` : undefined;
  const ramSpeed = scanState.memory?.modules.find((m) => m.speedMhz)?.speedMhz;
  const ramType = scanState.memory?.modules.find((m) => m.memoryType && m.memoryType !== "Desconocido")?.memoryType;
  const ramSpecs = scanState.memory
    ? [
        `Módulos: ${scanState.memory.installedModuleCount} de ${scanState.memory.modules.length} slots`,
        ramSpeed ? `Velocidad: ${ramSpeed} MHz` : "Velocidad: No reportada",
        ramType ? `Tipo: ${ramType}` : "Tipo: No reportado",
      ]
    : undefined;

  // Almacenamiento
  const storageDevices = scanState.devices.filter((d) => d.category === "storage");
  const primaryStorage = storageDevices[0];
  const storageName = primaryStorage?.name;
  const storageSpecs = primaryStorage
    ? [
        `Unidades detectadas: ${storageDevices.length}`,
        `Fabricante: ${primaryStorage.manufacturer || "No disponible"}`,
        `Estado: ${primaryStorage.statusDescription}`,
      ]
    : undefined;

  // Adaptadores de Red
  const netDevices = scanState.devices.filter((d) => d.category === "network");
  const primaryNet = netDevices[0];
  const netName = primaryNet?.name;
  const netSpecs = primaryNet
    ? [
        `Adaptadores detectados: ${netDevices.length}`,
        `Fabricante: ${primaryNet.manufacturer || "No disponible"}`,
        `Estado: ${primaryNet.statusDescription}`,
      ]
    : undefined;

  return (
    <div className={styles.container}>
      <QuickScanBanner />

      <DriverHealthCounters />

      {/* Acceso directo visible desde el dashboard para dispositivos con problemas */}
      {isScanned && issuesDevices.length > 0 && (
        <div className={styles.issuesCallout}>
          <div className={styles.issuesHeader}>
            <Warning20Filled style={{ color: dpColors.statusWarning }} />
            <span className={styles.issuesTitle}>
              {issuesDevices.length === 1
                ? `Atención requerida: ${issuesDevices[0].name} (${issuesDevices[0].statusDescription})`
                : `${issuesDevices.length} dispositivos requieren revisión o diagnóstico PnP`}
            </span>
          </div>
          <div className={styles.issuesActions}>
            <Button
              appearance="primary"
              size="small"
              icon={<Open20Regular />}
              onClick={() => setSelectedDevice(issuesDevices[0])}
            >
              Ver diagnóstico y resolver
            </Button>
            {issuesDevices.length > 1 && (
              <Button
                appearance="subtle"
                size="small"
                onClick={() => navigateToHardware("needs_review")}
              >
                Ver todos en Mi PC
              </Button>
            )}
          </div>
        </div>
      )}

      <section aria-label="Componentes principales de hardware">
        <h2 className={styles.sectionTitle}>Componentes Clave de Hardware</h2>
        <div className={styles.hardwareGrid}>
          <HardwareSummaryCard
            title="Procesador (CPU)"
            category="Cálculo & Lógica"
            icon={<DeveloperBoard24Regular />}
            detectedName={isScanned ? cpuName : undefined}
            specs={isScanned ? cpuSpecs : undefined}
            statusNote={isScanned && scanState.cpu ? "Detectado vía CPUID" : undefined}
          />
          <HardwareSummaryCard
            title="Placa Base (Motherboard)"
            category="Chipset & BIOS"
            icon={<Desktop24Regular />}
            detectedName={isScanned ? mbName : undefined}
            specs={isScanned ? mbSpecs : undefined}
            statusNote={isScanned && scanState.motherboard ? "Detectado vía SMBIOS" : undefined}
          />
          <HardwareSummaryCard
            title="Tarjeta Gráfica (GPU)"
            category="Video & Renderizado"
            icon={<Games24Regular />}
            detectedName={isScanned ? gpuName : undefined}
            specs={isScanned ? gpuSpecs : undefined}
            statusNote={isScanned && primaryGpu ? "Detectado vía SetupAPI (clic para ver detalles)" : undefined}
            onClick={primaryGpu ? () => setSelectedDevice(primaryGpu) : undefined}
          />
          <HardwareSummaryCard
            title="Memoria RAM"
            category="Almacenamiento Volátil"
            icon={<Storage24Regular />}
            detectedName={isScanned ? ramName : undefined}
            specs={isScanned ? ramSpecs : undefined}
            statusNote={isScanned && scanState.memory ? "Detectado vía SMBIOS Type 17" : undefined}
          />
          <HardwareSummaryCard
            title="Almacenamiento"
            category="Unidades NVMe / SATA"
            icon={<HardDrive24Regular />}
            detectedName={isScanned ? storageName : undefined}
            specs={isScanned ? storageSpecs : undefined}
            statusNote={isScanned && primaryStorage ? "Detectado vía SetupAPI (clic para ver detalles)" : undefined}
            onClick={primaryStorage ? () => setSelectedDevice(primaryStorage) : undefined}
          />
          <HardwareSummaryCard
            title="Adaptadores de Red"
            category="Ethernet & Wi-Fi"
            icon={<Router24Regular />}
            detectedName={isScanned ? netName : undefined}
            specs={isScanned ? netSpecs : undefined}
            statusNote={isScanned && primaryNet ? "Detectado vía SetupAPI (clic para ver detalles)" : undefined}
            onClick={primaryNet ? () => setSelectedDevice(primaryNet) : undefined}
          />
        </div>
      </section>

      {/* Drawer interactivo accesible directamente desde el Dashboard */}
      <HardwareDetailDrawer
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
      />
    </div>
  );
};
