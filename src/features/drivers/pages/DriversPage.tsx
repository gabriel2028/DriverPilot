import React, { useState, useMemo } from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { DriverItem, DriverStatus } from "../../../shared/types/driver.types";
import { DriverFilterBar } from "../components/DriverFilterBar";
import { DriversTable } from "../components/DriversTable";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    ...shorthands.gap("16px"),
  },
});

export const DriversPage: React.FC = () => {
  const styles = useStyles();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<DriverStatus | "all">("all");

  // Honestidad técnica: lista vacía real pre-escaneo nativo.
  const drivers: DriverItem[] = useMemo(() => [], []);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((driver) => {
      if (selectedStatus !== "all" && driver.status !== selectedStatus) {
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
  }, [drivers, selectedStatus, searchQuery]);

  const isFiltered = searchQuery.trim() !== "" || selectedStatus !== "all";

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedStatus("all");
  };

  return (
    <div className={styles.container}>
      <DriverFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        totalCount={filteredDrivers.length}
      />

      <DriversTable
        drivers={filteredDrivers}
        isFiltered={isFiltered}
        onClearFilters={clearFilters}
      />
    </div>
  );
};
