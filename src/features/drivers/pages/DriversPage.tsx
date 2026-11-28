import React, { useState, useMemo } from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { DriverItem, DriverStatus, DigitalSignatureStatus } from "../../../shared/types/driver.types";
import { HardwareDevice } from "../../../shared/types/hardware.types";
import { DriverFilterBar } from "../components/DriverFilterBar";
import { DriversTable } from "../components/DriversTable";
import { HardwareDetailDrawer } from "../../hardware/components/HardwareDetailDrawer";
import { useScan } from "../../../app/providers/ScanContext";
import { useNavigation } from "../../../app/navigation/navigationContext";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    ...shorthands.gap("16px"),
  },
});

function mapDeviceToDriverItem(device: HardwareDevice): DriverItem {
  let status: DriverStatus = "ok";
  if (device.pnpStatus === "ok") {
    status = "ok";
  } else if (device.pnpStatus === "driver_not_installed" || device.pnpStatus === "not_configured") {
    status = "missing";
  } else if (device.pnpStatus === "disabled") {
    status = "pending";
  } else if (device.pnpStatus === "driver_failed_start" || device.pnpStatus === "failed_post_start") {
    status = "error";
  } else {
    status = "error";
  }

  const signature: DigitalSignatureStatus = device.isVerifiedBySystem ? "whql" : "vendor";

  return {
    id: device.id,
    deviceName: device.name,
    category: device.category,
    manufacturer: device.manufacturer || "Desconocido",
    installedVersion: device.driverVersion || "No reportada",
    installedDate: device.driverDate || "No reportada",
    provider: device.driverProvider || device.manufacturer || "Estándar de Windows",
    signature,
    status,
    hardwareId: device.hardwareIds[0],
    deviceInstancePath: device.deviceInstanceId,
  };
}

export const DriversPage: React.FC = () => {
  const styles = useStyles();
  const { scanState } = useScan();
  const { driverStatusFilter, setDriverStatusFilter } = useNavigation();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDevice, setSelectedDevice] = useState<HardwareDevice | null>(null);

  // Mapeamos los dispositivos reales detectados por el motor nativo de Windows
  const drivers: DriverItem[] = useMemo(() => {
    return scanState.devices.map(mapDeviceToDriverItem);
  }, [scanState.devices]);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((driver) => {
      if (driverStatusFilter !== "all" && driver.status !== driverStatusFilter) {
        return false;
      }
      if (searchQuery.trim() !== "") {
        const q = searchQuery.toLowerCase();
        const matchesName = driver.deviceName.toLowerCase().includes(q);
        const matchesVendor = driver.manufacturer.toLowerCase().includes(q);
        const matchesVer = driver.installedVersion.toLowerCase().includes(q);
        if (!matchesName && !matchesVendor && !matchesVer) return false;
      }
      return true;
    });
  }, [drivers, driverStatusFilter, searchQuery]);

  const isFiltered = searchQuery.trim() !== "" || driverStatusFilter !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setDriverStatusFilter("all");
  };

  const handleSelectDriver = (driverItem: DriverItem) => {
    const matchedDevice = scanState.devices.find((d) => d.id === driverItem.id);
    if (matchedDevice) {
      setSelectedDevice(matchedDevice);
    }
  };

  return (
    <div className={styles.container}>
      <DriverFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedStatus={driverStatusFilter}
        onStatusChange={setDriverStatusFilter}
        totalCount={filteredDrivers.length}
      />

      <DriversTable
        drivers={filteredDrivers}
        isFiltered={isFiltered}
        onClearFilters={clearFilters}
        onSelectDriver={handleSelectDriver}
      />

      <HardwareDetailDrawer
        device={selectedDevice}
        onClose={() => setSelectedDevice(null)}
      />
    </div>
  );
};
