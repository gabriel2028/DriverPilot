import React from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import {
  DeveloperBoard24Regular,
  Games24Regular,
  Storage24Regular,
  HardDrive24Regular,
  Router24Regular,
  Desktop24Regular,
} from "@fluentui/react-icons";
import { QuickScanBanner } from "../components/QuickScanBanner";
import { DriverHealthCounters } from "../components/DriverHealthCounters";
import { HardwareSummaryCard } from "../components/HardwareSummaryCard";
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
});

export const DashboardPage: React.FC = () => {
  const styles = useStyles();

  return (
    <div className={styles.container}>
      <QuickScanBanner />

      <DriverHealthCounters />

      <section aria-label="Componentes principales de hardware">
        <h2 className={styles.sectionTitle}>Componentes Clave de Hardware</h2>
        <div className={styles.hardwareGrid}>
          <HardwareSummaryCard
            title="Procesador (CPU)"
            category="Cálculo & Lógica"
            icon={<DeveloperBoard24Regular />}
          />
          <HardwareSummaryCard
            title="Placa Base (Motherboard)"
            category="Chipset & BIOS"
            icon={<Desktop24Regular />}
          />
          <HardwareSummaryCard
            title="Tarjeta Gráfica (GPU)"
            category="Video & Renderizado"
            icon={<Games24Regular />}
          />
          <HardwareSummaryCard
            title="Memoria RAM"
            category="Almacenamiento Volátil"
            icon={<Storage24Regular />}
          />
          <HardwareSummaryCard
            title="Almacenamiento"
            category="Unidades NVMe / SATA"
            icon={<HardDrive24Regular />}
          />
          <HardwareSummaryCard
            title="Adaptadores de Red"
            category="Ethernet & Wi-Fi"
            icon={<Router24Regular />}
          />
        </div>
      </section>
    </div>
  );
};
