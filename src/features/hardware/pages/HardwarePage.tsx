import React, { useState, useMemo } from "react";
import { makeStyles, shorthands, Input } from "@fluentui/react-components";
import { Search20Regular } from "@fluentui/react-icons";
import { HardwareCategory, DeviceType, HardwareDevice } from "../../../shared/types/hardware.types";
import { HardwareCategoryNav } from "../components/HardwareCategoryNav";
import { HardwareDeviceList } from "../components/HardwareDeviceList";
import { HardwareDetailDrawer } from "../components/HardwareDetailDrawer";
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
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.gap("14px"),
    flexWrap: "wrap",
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("12px", "16px"),
  },
  searchInput: {
    minWidth: "280px",
    flexGrow: 1,
    backgroundColor: dpColors.surfaceSunken,
    color: dpColors.textPrimary,
  },
  typeFilterGroup: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("6px"),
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
  countBadge: {
    fontSize: "12px",
    color: dpColors.textMuted,
  },
});

export const HardwarePage: React.FC = () => {
  const styles = useStyles();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<HardwareCategory>("all");
  const [selectedType, setSelectedType] = useState<DeviceType>("all");
  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);

  // Honestidad técnica: sin backend nativo conectado, no inventamos dispositivos.
  // El estado inicial es una lista vacía real.
  const devices: HardwareDevice[] = useMemo(() => [], []);

  const filteredDevices = useMemo(() => {
    return devices.filter((device) => {
      if (selectedCategory !== "all" && device.category !== selectedCategory) {
        return false;
      }
      if (selectedType !== "all" && device.deviceType !== selectedType) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchesName = device.name.toLowerCase().includes(q);
        const matchesVendor = device.manufacturer.toLowerCase().includes(q);
        const matchesHwId = device.hardwareIds.some((id) => id.toLowerCase().includes(q));
        if (!matchesName && !matchesVendor && !matchesHwId) return false;
      }
      return true;
    });
  }, [devices, selectedCategory, selectedType, searchQuery]);

  const isFiltered = searchQuery.trim() !== "" || selectedCategory !== "all" || selectedType !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedType("all");
  };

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
        <Input
          className={styles.searchInput}
          placeholder="Buscar por nombre, fabricante o Hardware ID (Ctrl + F)..."
          contentBefore={<Search20Regular />}
          value={searchQuery}
          onChange={(_, data) => setSearchQuery(data.value)}
          aria-label="Buscar dispositivos de hardware"
        />

        <div className={styles.typeFilterGroup} role="group" aria-label="Filtro por tipo de dispositivo">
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

        <div className={styles.countBadge}>
          {filteredDevices.length} dispositivos detectados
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
