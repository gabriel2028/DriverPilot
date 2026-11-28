import React from "react";
import { FluentProvider } from "@fluentui/react-components";
import { driverPilotDarkTheme } from "../shared/theme/fluentTheme";
import { NavigationProvider, useNavigation } from "./navigation/navigationContext";
import { ScanProvider, useScan } from "./providers/ScanContext";
import { AppLayout } from "../shared/components/layout/AppLayout";
import { DashboardPage } from "../features/dashboard/pages/DashboardPage";
import { HardwarePage } from "../features/hardware/pages/HardwarePage";
import { DriversPage } from "../features/drivers/pages/DriversPage";
import { DownloadsPage } from "../features/downloads/pages/DownloadsPage";
import { SettingsPage } from "../features/settings/pages/SettingsPage";
import { useKeyboardShortcut } from "../shared/hooks/useKeyboardShortcut";
import "./App.css";

const AppContent: React.FC = () => {
  const { activeSection, setActiveSection } = useNavigation();
  const { requestScan } = useScan();

  // Atajos globales de teclado del sistema (F5 / Ctrl+R, Ctrl+F)
  useKeyboardShortcut({
    onScan: () => requestScan(),
    onSearchFocus: () => {
      // Si el usuario presiona Ctrl+F y está en dashboard, ir a Mi PC para buscar
      if (activeSection === "dashboard") {
        setActiveSection("hardware");
      }
    },
  });

  const renderActiveSection = () => {
    switch (activeSection) {
      case "dashboard":
        return <DashboardPage />;
      case "hardware":
        return <HardwarePage />;
      case "drivers":
        return <DriversPage />;
      case "downloads":
        return <DownloadsPage />;
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppLayout>{renderActiveSection()}</AppLayout>;
};

function App() {
  return (
    <FluentProvider theme={driverPilotDarkTheme}>
      <NavigationProvider>
        <ScanProvider>
          <AppContent />
        </ScanProvider>
      </NavigationProvider>
    </FluentProvider>
  );
}

export default App;
