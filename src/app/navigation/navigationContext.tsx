import React, { createContext, useContext, useState } from "react";
import { NavigationSectionId, NavigationSection } from "../../shared/types/navigation.types";

interface NavigationContextType {
  activeSection: NavigationSectionId;
  setActiveSection: (section: NavigationSectionId) => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  sections: NavigationSection[];
}

export const SECTIONS: NavigationSection[] = [
  {
    id: "dashboard",
    label: "Inicio",
    shortLabel: "Inicio",
    description: "Visión general del equipo, estado del hardware y salud de controladores.",
  },
  {
    id: "hardware",
    label: "Mi PC",
    shortLabel: "Mi PC",
    description: "Inventario de hardware detectado, buses y cadenas de Hardware ID.",
  },
  {
    id: "drivers",
    label: "Controladores",
    shortLabel: "Drivers",
    description: "Auditoría de controladores instalados, versiones y firmas digitales.",
  },
  {
    id: "downloads",
    label: "Descargas",
    shortLabel: "Descargas",
    description: "Historial de paquetes descargados y verificación de integridad SHA-256.",
  },
  {
    id: "settings",
    label: "Configuración",
    shortLabel: "Ajustes",
    description: "Preferencias de enumeración de hardware, seguridad y privacidad.",
  },
];

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

export const NavigationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeSection, setActiveSection] = useState<NavigationSectionId>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => !prev);
  };

  return (
    <NavigationContext.Provider
      value={{
        activeSection,
        setActiveSection,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        toggleSidebar,
        sections: SECTIONS,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
};

export const useNavigation = (): NavigationContextType => {
  const context = useContext(NavigationContext);
  if (!context) {
    throw new Error("useNavigation must be used within a NavigationProvider");
  }
  return context;
};
