import React, { createContext, useContext, useState, useCallback } from "react";
import { ScanState } from "../../shared/types/scan.types";
import { scanHardware } from "../../services/tauri/hardware";

interface ScanContextType {
  scanState: ScanState;
  requestScan: () => Promise<void>;
  isScanInfoDialogOpen: boolean;
  closeScanInfoDialog: () => void;
}

const initialScanState: ScanState = {
  status: "idle",
  stepMessage: "Listo para auditar hardware y controladores.",
  lastScanDate: null,
  devicesOkCount: 0,
  devicesAuditedCount: 0,
  outdatedDriversCount: 0,
  devicesWithoutDriverCount: 0,
  devicesWithProblemsCount: 0,
  devicesWithIssuesCount: 0,
  pendingReviewCount: 0,
  devices: [],
  cpu: null,
  memory: null,
  motherboard: null,
  bios: null,
  partialErrors: [],
};

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export const ScanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scanState, setScanState] = useState<ScanState>(initialScanState);
  const [isScanInfoDialogOpen, setIsScanInfoDialogOpen] = useState<boolean>(false);

  const requestScan = useCallback(async () => {
    // Evitar iniciar múltiples análisis concurrentes
    if (scanState.status === "scanning") {
      return;
    }

    setScanState((prev) => ({
      ...prev,
      status: "scanning",
      stepMessage: "Consultando APIs nativas de Windows (SetupAPI, CPUID, SMBIOS)...",
      errorMessage: undefined,
    }));

    try {
      const result = await scanHardware();

      const lastScanDate = result.scanTimestamp
        ? new Date(result.scanTimestamp)
        : new Date();

      const hasPartialErrors = result.partialErrors.length > 0;

      setScanState({
        status: hasPartialErrors ? "partial" : "completed",
        stepMessage: hasPartialErrors
          ? `Análisis completado con ${result.partialErrors.length} advertencia(s).`
          : "Auditoría de hardware completada exitosamente.",
        lastScanDate,
        devicesOkCount: result.devicesOkCount,
        devicesAuditedCount: result.totalDevicesCount,
        outdatedDriversCount: 0, // No se simulan actualizaciones
        devicesWithoutDriverCount: result.devicesWithoutDriverCount,
        devicesWithProblemsCount: result.devicesWithProblemsCount,
        devicesWithIssuesCount: result.devicesWithIssuesCount,
        pendingReviewCount: result.devicesWithIssuesCount,
        devices: result.devices,
        cpu: result.cpu,
        memory: result.memory,
        motherboard: result.motherboard,
        bios: result.bios,
        partialErrors: result.partialErrors,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      setScanState((prev) => ({
        ...prev,
        status: "error",
        stepMessage: "Error durante la detección de hardware.",
        errorMessage: message,
      }));
    }
  }, [scanState.status]);

  const closeScanInfoDialog = useCallback(() => {
    setIsScanInfoDialogOpen(false);
  }, []);

  return (
    <ScanContext.Provider
      value={{
        scanState,
        requestScan,
        isScanInfoDialogOpen,
        closeScanInfoDialog,
      }}
    >
      {children}
    </ScanContext.Provider>
  );
};

export const useScan = (): ScanContextType => {
  const context = useContext(ScanContext);
  if (!context) {
    throw new Error("useScan must be used within a ScanProvider");
  }
  return context;
};
