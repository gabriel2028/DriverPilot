import React from "react";
import { makeStyles, shorthands, Button, Tooltip } from "@fluentui/react-components";
import {
  Home24Regular,
  Home24Filled,
  Desktop24Regular,
  Desktop24Filled,
  HardDrive24Regular,
  HardDrive24Filled,
  ArrowDownload24Regular,
  ArrowDownload24Filled,
  Settings24Regular,
  Settings24Filled,
  ChevronLeft20Regular,
  ChevronRight20Regular,
  ShieldCheckmark16Filled,
} from "@fluentui/react-icons";
import { useNavigation } from "../../../app/navigation/navigationContext";
import { NavigationSectionId } from "../../../shared/types/navigation.types";
import { dpColors } from "../../theme/tokens";

const useStyles = makeStyles({
  sidebar: {
    height: "100%",
    backgroundColor: dpColors.bgSecondary,
    ...shorthands.borderRight("1px", "solid", dpColors.borderSubtle),
    display: "flex",
    flexDirection: "column",
    transition: "width 0.2s cubic-bezier(0.33, 1, 0.68, 1)",
    userSelect: "none",
    position: "relative",
    zIndex: 10,
    flexShrink: 0,
  },
  header: {
    height: "64px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    ...shorthands.padding("0", "16px"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
    overflow: "hidden",
  },
  brand: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("10px"),
    overflow: "hidden",
    textDecorationLine: "none",
  },
  logoIcon: {
    width: "28px",
    height: "28px",
    minWidth: "28px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  brandTextWrapper: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    whiteSpace: "nowrap",
  },
  brandTitle: {
    fontSize: "15px",
    fontWeight: 600,
    color: dpColors.textPrimary,
    letterSpacing: "0.2px",
  },
  brandVersion: {
    fontSize: "10px",
    color: dpColors.textMuted,
    fontFamily: '"Cascadia Code", monospace',
  },
  toggleBtn: {
    minWidth: "28px",
    height: "28px",
    ...shorthands.padding("0"),
    color: dpColors.textSecondary,
    ":hover": {
      color: dpColors.accentPrimary,
    },
  },
  navList: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
    ...shorthands.padding("16px", "8px"),
    flexGrow: 1,
    overflowY: "auto",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    ...shorthands.padding("10px", "12px"),
    ...shorthands.borderRadius("8px"),
    ...shorthands.border("1px", "solid", "transparent"),
    backgroundColor: "transparent",
    color: dpColors.textSecondary,
    cursor: "pointer",
    fontSize: "14px",
    fontWeight: 500,
    transition: "all 0.15s ease",
    textAlign: "left",
    width: "100%",
    position: "relative",
    ":hover": {
      backgroundColor: dpColors.surfaceCard,
      color: dpColors.textPrimary,
    },
  },
  navItemActive: {
    backgroundColor: "rgba(0, 210, 196, 0.08)",
    color: dpColors.textPrimary,
    fontWeight: 600,
    ...shorthands.border("1px", "solid", "rgba(0, 210, 196, 0.25)"),
    ":hover": {
      backgroundColor: "rgba(0, 210, 196, 0.12)",
    },
  },
  activeIndicator: {
    position: "absolute",
    left: "0",
    top: "6px",
    bottom: "6px",
    width: "3px",
    backgroundColor: dpColors.accentPrimary,
    ...shorthands.borderRadius("0", "2px", "2px", "0"),
  },
  navIcon: {
    fontSize: "20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minWidth: "24px",
    height: "24px",
  },
  navLabel: {
    marginLeft: "12px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  footer: {
    ...shorthands.padding("12px", "14px"),
    ...shorthands.borderTop("1px", "solid", dpColors.borderSubtle),
    backgroundColor: dpColors.bgSecondary,
    overflow: "hidden",
  },
  statusBadge: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    fontSize: "11px",
    color: dpColors.textMuted,
    whiteSpace: "nowrap",
  },
  statusDot: {
    color: dpColors.statusSuccess,
    fontSize: "14px",
    display: "flex",
    alignItems: "center",
  },
});

export const Sidebar: React.FC = () => {
  const styles = useStyles();
  const { activeSection, setActiveSection, isSidebarCollapsed, toggleSidebar } = useNavigation();

  const getSectionIcon = (id: NavigationSectionId, isActive: boolean) => {
    switch (id) {
      case "dashboard":
        return isActive ? (
          <Home24Filled style={{ color: dpColors.accentPrimary }} />
        ) : (
          <Home24Regular />
        );
      case "hardware":
        return isActive ? (
          <Desktop24Filled style={{ color: dpColors.accentPrimary }} />
        ) : (
          <Desktop24Regular />
        );
      case "drivers":
        return isActive ? (
          <HardDrive24Filled style={{ color: dpColors.accentPrimary }} />
        ) : (
          <HardDrive24Regular />
        );
      case "downloads":
        return isActive ? (
          <ArrowDownload24Filled style={{ color: dpColors.accentPrimary }} />
        ) : (
          <ArrowDownload24Regular />
        );
      case "settings":
        return isActive ? (
          <Settings24Filled style={{ color: dpColors.accentPrimary }} />
        ) : (
          <Settings24Regular />
        );
    }
  };

  const navItems: Array<{ id: NavigationSectionId; label: string }> = [
    { id: "dashboard", label: "Inicio" },
    { id: "hardware", label: "Mi PC" },
    { id: "drivers", label: "Controladores" },
    { id: "downloads", label: "Descargas" },
    { id: "settings", label: "Configuración" },
  ];

  return (
    <aside
      className={styles.sidebar}
      style={{ width: isSidebarCollapsed ? "64px" : "240px" }}
      aria-label="Navegación principal de DriverPilot"
    >
      <div className={styles.header}>
        <div className={styles.brand}>
          <div className={styles.logoIcon}>
            {/* Isotipo vector de compás / timón técnico de DriverPilot */}
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" stroke={dpColors.accentPrimary} strokeWidth="1.5" />
              <circle cx="12" cy="12" r="4" stroke={dpColors.textPrimary} strokeWidth="1.2" />
              <line x1="12" y1="2" x2="12" y2="7" stroke={dpColors.accentPrimary} strokeWidth="1.5" />
              <line x1="12" y1="17" x2="12" y2="22" stroke={dpColors.accentPrimary} strokeWidth="1.5" />
              <line x1="2" y1="12" x2="7" y2="12" stroke={dpColors.accentPrimary} strokeWidth="1.5" />
              <line x1="17" y1="12" x2="22" stroke={dpColors.accentPrimary} strokeWidth="1.5" />
              <circle cx="12" cy="12" r="1.5" fill={dpColors.accentPrimary} />
            </svg>
          </div>
          {!isSidebarCollapsed && (
            <div className={styles.brandTextWrapper}>
              <span className={styles.brandTitle}>DriverPilot</span>
              <span className={styles.brandVersion}>v0.1.0 • Desktop</span>
            </div>
          )}
        </div>
        <Tooltip
          content={isSidebarCollapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
          relationship="label"
        >
          <Button
            appearance="subtle"
            size="small"
            className={styles.toggleBtn}
            onClick={toggleSidebar}
            icon={isSidebarCollapsed ? <ChevronRight20Regular /> : <ChevronLeft20Regular />}
            aria-label={isSidebarCollapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
          />
        </Tooltip>
      </div>

      <nav className={styles.navList}>
        {navItems.map((item) => {
          const isActive = activeSection === item.id;
          const buttonElement = (
            <button
              key={item.id}
              className={`${styles.navItem} ${isActive ? styles.navItemActive : ""}`}
              onClick={() => setActiveSection(item.id)}
              style={isSidebarCollapsed ? { justifyContent: "center", padding: "10px 0" } : undefined}
              aria-current={isActive ? "page" : undefined}
            >
              {isActive && <div className={styles.activeIndicator} />}
              <span className={styles.navIcon}>{getSectionIcon(item.id, isActive)}</span>
              {!isSidebarCollapsed && <span className={styles.navLabel}>{item.label}</span>}
            </button>
          );

          if (isSidebarCollapsed) {
            return (
              <Tooltip key={item.id} content={item.label} relationship="label" positioning="after">
                {buttonElement}
              </Tooltip>
            );
          }

          return buttonElement;
        })}
      </nav>

      <div className={styles.footer}>
        <div
          className={styles.statusBadge}
          style={isSidebarCollapsed ? { justifyContent: "center" } : undefined}
          title="Ejecutando en Modo Usuario sin privilegios elevados innecesarios"
        >
          <span className={styles.statusDot}>
            <ShieldCheckmark16Filled />
          </span>
          {!isSidebarCollapsed && <span>Modo Usuario (OK)</span>}
        </div>
      </div>
    </aside>
  );
};
