import React, { createContext, useContext, useState, useCallback } from "react";
import { ScanState } from "../../shared/types/scan.types";

interface ScanContextType {
  scanState: ScanState;
  requestScan: () => void;
  isScanInfoDialogOpen: boolean;
  closeScanInfoDialog: () => void;
}

const initialScanState: ScanState = {
  status: "idle",
  stepMessage: "Listo para auditar hardware y controladores.",
  lastScanDate: null,
  devicesAuditedCount: 0,
  outdatedDriversCount: 0,
  devicesWithoutDriverCount: 0,
  devicesWithIssuesCount: 0,
  pendingReviewCount: 0,
};

const ScanContext = createContext<ScanContextType | undefined>(undefined);

export const ScanProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [scanState] = useState<ScanState>(initialScanState);
  const [isScanInfoDialogOpen, setIsScanInfoDialogOpen] = useState<boolean>(false);

  const requestScan = useCallback(() => {
    // Honestidad técnica: No simular análisis ni progreso.
    // Informar claramente al usuario que el backend Rust ScanHardware está en preparación.
    setIsScanInfoDialogOpen(true);
  }, []);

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
