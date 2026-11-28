import React, { useState, useMemo, useEffect } from "react";
import { makeStyles, shorthands, Input } from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { HardwareCategory, DeviceType, HardwareDevice } from "../../../shared/types/hardware.types";
import { HardwareCategoryNav } from "../components/HardwareCategoryNav";
import { HardwareDeviceList } from "../components/HardwareDeviceList";
import { HardwareDetailDrawer } from "../components/HardwareDetailDrawer";
import { useScan } from "../../../app/providers/ScanContext";
import { useNavigation, HardwareStatusFilter } from "../../../app/navigation/navigationContext";
import { dpColors } from "../../../shared/theme/tokens";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    ...shorthands.gap("16px"),
  },
  filterBar: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("12px"),
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("14px", "16px"),
  },
  searchRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("14px"),
    flexWrap: "wrap",
  },
  searchInput: {
    minWidth: "280px",
    flexGrow: 1,
    backgroundColor: dpColors.surfaceSunken,
    color: dpColors.textPrimary,
  },
  filtersRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("12px"),
    flexWrap: "wrap",
    ...shorthands.borderTop("1px", "solid", dpColors.borderSubtle),
    paddingTop: "10px",
  },
  filterGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
    flexWrap: "wrap",
  },
  filterGroupLabel: {
    fontSize: "11px",
    fontWeight: 600,
    color: dpColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
    marginRight: "4px",
  },
  typeBtn: {
    ...shorthands.padding("4px", "10px"),
    ...shorthands.borderRadius("6px"),
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
    backgroundColor: "transparent",
    color: dpColors.textSecondary,
    fontSize: "12px",
    cursor: "pointer",
    transition: "all 0.15s ease",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      color: dpColors.textPrimary,
    },
  },
  typeBtnActive: {
    backgroundColor: dpColors.accentSubtle,
    color: dpColors.accentPrimary,
    fontWeight: 600,
    ...shorthands.borderColor(dpColors.accentPrimary),
  },
  typeBtnProblem: {
    backgroundColor: "rgba(220, 38, 38, 0.15)",
    color: "#EF4444",
    fontWeight: 600,
    ...shorthands.borderColor("#EF4444"),
  },
  countBadge: {
    fontSize: "12px",
    color: dpColors.textMuted,
  },
});

export const HardwarePage: React.FC = () => {
  const styles = useStyles();
  const { scanState } = useScan();
  const {
    hardwareStatusFilter,
    setHardwareStatusFilter,
    selectedDeviceId,
    setSelectedDeviceId,
  } = useNavigation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<HardwareCategory>("all");
  const [selectedType, setSelectedType] = useState<DeviceType>("all");
  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);

  // Consumimos los dispositivos reales detectados por el motor nativo de Windows
  const devices: HardwareDevice[] = scanState.devices;

  // Auto-seleccionar dispositivo si viene indicado en navegación
  useEffect(() => {
    if (selectedDeviceId) {
      const match = devices.find((d) => d.id === selectedDeviceId);
      if (match) {
        setSelectedDevice(match);
      }
      setSelectedDeviceId(null);
    }
  }, [selectedDeviceId, devices, setSelectedDeviceId]);

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      // 1. Filtro de Categoría funcional
      if (selectedCategory !== "all" && device.category !== selectedCategory) {
        return false;
      }
      // 2. Filtro de Tipo de dispositivo
      if (selectedType !== "all" && device.deviceType !== selectedType) {
        return false;
      }
      // 3. Filtro de Estado PnP
      if (hardwareStatusFilter === "ok" && device.pnpStatus !== "ok") {
        return false;
      }
      if (
        hardwareStatusFilter === "with_problems" &&
        !(
          device.pnpStatus === "disabled" ||
          device.pnpStatus === "driver_failed_start" ||
          device.pnpStatus === "failed_post_start" ||
          device.pnpStatus === "unknown_problem"
        )
      ) {
        return false;
      }
      if (
        hardwareStatusFilter === "missing_driver" &&
        !(
          device.pnpStatus === "driver_not_installed" ||
          device.pnpStatus === "not_configured"
        )
      ) {
        return false;
      }
      if (hardwareStatusFilter === "needs_review" && device.pnpStatus === "ok") {
        return false;
      }
      // 4. Búsqueda por texto
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchesName = device.name.toLowerCase().includes(q);
        const matchesVendor = device.manufacturer.toLowerCase().includes(q);
        const matchesHwId = device.hardwareIds.some((id) => id.toLowerCase().includes(q));
        if (!matchesName && !matchesVendor && !matchesHwId) return false;
      }
      return true;
    });
  }, [devices, selectedCategory, selectedType, hardwareStatusFilter, searchQuery]);

  const isFiltered =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedType !== "all" ||
    hardwareStatusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedType("all");
    setHardwareStatusFilter("all");
  };

  const statusOptions: Array<{ id: HardwareStatusFilter; label: string }> = [
    { id: "all", label: "Todos los estados" },
    { id: "ok", label: "Correctos" },
    { id: "with_problems", label: "Con problemas" },
    { id: "missing_driver", label: "Sin controlador" },
    { id: "needs_review", label: "Requieren revisión" },
  ];

  const typeOptions: Array<{ id: DeviceType; label: string }> = [
    { id: "all", label: "Todos los tipos" },
    { id: "physical", label: "Físico" },
    { id: "virtual", label: "Virtual" },
    { id: "software", label: "Software" },
    { id: "unknown", label: "Desconocido" },
  ];

  return (
    <div className={styles.container}>
      <div className={styles.filterBar}>
        <div className={styles.searchRow}>
          <Input
            className={styles.searchInput}
            placeholder="Buscar por nombre, fabricante o Hardware ID (Ctrl + F)..."
            contentBefore={<Search20Regular />}
            value={searchQuery}
            onChange={(_, data) => setSearchQuery(data.value)}
            aria-label="Buscar dispositivos de hardware"
          />

          <div className={styles.countBadge}>
            {filteredDevices.length} de {devices.length} dispositivos
          </div>
        </div>

        <div className={styles.filtersRow}>
          {/* Filtro por Estado PnP */}
          <div className={styles.filterGroup} role="group" aria-label="Filtro por estado de dispositivo">
            <span className={styles.filterGroupLabel}>Estado:</span>
            {statusOptions.map((opt) => {
              const isActive = hardwareStatusFilter === opt.id;
              const isProblemActive = isActive && (opt.id === "with_problems" || opt.id === "missing_driver");
              return (
                <button
                  key={opt.id}
                  className={`${styles.typeBtn} ${
                    isProblemActive
                      ? styles.typeBtnProblem
                      : isActive
                      ? styles.typeBtnActive
                      : ""
                  }`}
                  onClick={() => setHardwareStatusFilter(opt.id)}
                  aria-pressed={isActive}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Filtro por Clasificación de tipo */}
          <div className={styles.filterGroup} role="group" aria-label="Filtro por tipo de dispositivo">
            <span className={styles.filterGroupLabel}>Tipo:</span>
            {typeOptions.map((opt) => {
              const isActive = selectedType === opt.id;
              return (
                <button
                  key={opt.id}
                  className={`${styles.typeBtn} ${isActive ? styles.typeBtnActive : ""}`}
                  onClick={() => setSelectedType(opt.id)}
                  aria-pressed={isActive}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <HardwareCategoryNav
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      <HardwareDeviceList
        devices={filteredDevices}
        onSelectDevice={setSelectedDevice}
        isFiltered={isFiltered}
        onClearFilters={clearFilters}
      />

      <HardwareDetailDrawer
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
      />
    </div>
  );
};
