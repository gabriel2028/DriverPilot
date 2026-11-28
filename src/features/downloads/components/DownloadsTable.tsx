import React, { useState, useEffect, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableRow,
  TableHeaderCell,
  TableBody,
  TableCell,
  TableCellLayout,
  makeStyles,
  shorthands,
  Button,
  Spinner,
} from "@fluentui/react-components";
import {
  ArrowDownload24Regular,
  FolderOpen20Regular,
  Delete20Regular,
  ErrorCircle16Regular,
} from "@fluentui/react-icons";
import { EmptyState } from "../../../shared/components/feedback/EmptyState";
import { StatusBadge } from "../../../shared/components/data-display/StatusBadge";
import { dpColors } from "../../../shared/theme/tokens";
import {
  getOrCreatePackagesDir,
  openPackagesDirectory,
} from "../../../services/tauri/packages";

export interface DownloadedPackage {
  id: string;
  fileName: string;
  version: string;
  manufacturer: string;
  size: string;
  sha256Hash: string;
  isIntegrityVerified: boolean;
  downloadDate: string;
}

interface DownloadsTableProps {
  packages: DownloadedPackage[];
}

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("16px"),
  },
  headerBanner: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    ...shorthands.padding("14px", "20px"),
    flexWrap: "wrap",
    ...shorthands.gap("12px"),
  },
  dirInfo: {
    display: "flex",
    flexDirection: "column",
    ...shorthands.gap("4px"),
  },
  dirLabel: {
    fontSize: "12px",
    fontWeight: 600,
    color: dpColors.textSecondary,
    textTransform: "uppercase",
  },
  dirPath: {
    fontFamily: '"Cascadia Code", monospace',
    fontSize: "13px",
    color: dpColors.accentPrimary,
    backgroundColor: dpColors.surfaceSunken,
    ...shorthands.padding("4px", "8px"),
    ...shorthands.borderRadius("4px"),
    ...shorthands.border("1px", "solid", dpColors.borderSubtle),
  },
  openFolderBtn: {
    backgroundColor: dpColors.surfaceSunken,
    color: dpColors.textPrimary,
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
      ...shorthands.borderColor(dpColors.accentPrimary),
      color: dpColors.accentPrimary,
    },
  },
  errorBanner: {
    display: "flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    ...shorthands.border("1px", "solid", "rgba(239, 68, 68, 0.25)"),
    ...shorthands.borderRadius("6px"),
    ...shorthands.padding("8px", "14px"),
    fontSize: "12px",
    color: "#EF4444",
  },
  pathLoading: {
    display: "inline-flex",
    alignItems: "center",
    ...shorthands.gap("8px"),
    fontFamily: '"Cascadia Code", monospace',
    fontSize: "13px",
    color: dpColors.textSecondary,
  },
  tableContainer: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    overflowX: "auto",
  },
  table: {
    minWidth: "750px",
  },
  headerCell: {
    color: dpColors.textSecondary,
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    backgroundColor: dpColors.bgSecondary,
    ...shorthands.padding("12px", "14px"),
  },
  cell: {
    color: dpColors.textPrimary,
    fontSize: "13px",
    ...shorthands.padding("12px", "14px"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
  },
});

export const DownloadsTable: React.FC<DownloadsTableProps> = ({ packages }) => {
  const styles = useStyles();

  const [resolvedPath, setResolvedPath] = useState<string | null>(null);
  const [isResolvingPath, setIsResolvingPath] = useState(true);
  const [isOpening, setIsOpening] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setIsResolvingPath(true);

    getOrCreatePackagesDir()
      .then((path) => {
        if (!cancelled) {
          setResolvedPath(path);
          setErrorMessage(null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResolvedPath(null);
          setErrorMessage(
            `No se pudo resolver el directorio de paquetes: ${err}`
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsResolvingPath(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleOpenFolder = useCallback(async () => {
    setIsOpening(true);
    setErrorMessage(null);

    try {
      await openPackagesDirectory();
    } catch (err) {
      setErrorMessage(`No se pudo abrir la carpeta: ${err}`);
    } finally {
      setIsOpening(false);
    }
  }, []);

  return (
    <div className={styles.container}>
      <div className={styles.headerBanner}>
        <div className={styles.dirInfo}>
          <span className={styles.dirLabel}>Directorio de Almacenamiento Local</span>
          {isResolvingPath ? (
            <span className={styles.pathLoading}>
              <Spinner size="tiny" />
              Resolviendo ruta…
            </span>
          ) : resolvedPath ? (
            <span className={styles.dirPath}>{resolvedPath}</span>
          ) : (
            <span className={styles.dirPath}>No disponible</span>
          )}
        </div>
        <Button
          appearance="secondary"
          icon={isOpening ? <Spinner size="tiny" /> : <FolderOpen20Regular />}
          className={styles.openFolderBtn}
          title="Abrir carpeta local de paquetes en el Explorador de Windows"
          disabled={isResolvingPath || isOpening}
          onClick={handleOpenFolder}
        >
          {isOpening ? "Abriendo…" : "Explorar carpeta"}
        </Button>
      </div>

      {errorMessage && (
        <div className={styles.errorBanner} role="alert">
          <ErrorCircle16Regular />
          {errorMessage}
        </div>
      )}

      {packages.length === 0 ? (
        <EmptyState
          icon={<ArrowDownload24Regular />}
          title="No hay paquetes de controladores descargados"
          description="Los paquetes descargados desde fuentes oficiales autorizadas por el usuario se gestionarán en esta sección, con verificación criptográfica de integridad (SHA-256) antes de cualquier instalación."
          technicalHint="Integridad: SHA-256 Checksum • Autenticación: Microsoft WHQL / Authenticode"
        />
      ) : (
        <div className={styles.tableContainer}>
          <Table className={styles.table} aria-label="Historial de paquetes descargados">
            <TableHeader>
              <TableRow>
                <TableHeaderCell className={styles.headerCell}>Paquete</TableHeaderCell>
                <TableHeaderCell className={styles.headerCell}>Versión</TableHeaderCell>
                <TableHeaderCell className={styles.headerCell}>Fabricante</TableHeaderCell>
                <TableHeaderCell className={styles.headerCell}>Tamaño</TableHeaderCell>
                <TableHeaderCell className={styles.headerCell}>Integridad SHA-256</TableHeaderCell>
                <TableHeaderCell className={styles.headerCell}>Acciones</TableHeaderCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {packages.map((pkg) => (
                <TableRow key={pkg.id}>
                  <TableCell className={styles.cell}>
                    <TableCellLayout>{pkg.fileName}</TableCellLayout>
                  </TableCell>
                  <TableCell className={styles.cell}>{pkg.version}</TableCell>
                  <TableCell className={styles.cell}>{pkg.manufacturer}</TableCell>
                  <TableCell className={styles.cell}>{pkg.size}</TableCell>
                  <TableCell className={styles.cell}>
                    <StatusBadge
                      type={pkg.isIntegrityVerified ? "success" : "warning"}
                      label={pkg.isIntegrityVerified ? "SHA-256 Verificado" : "Sin verificar"}
                    />
                  </TableCell>
                  <TableCell className={styles.cell}>
                    <Button
                      appearance="subtle"
                      size="small"
                      icon={<Delete20Regular />}
                      title="Eliminar paquete"
                      aria-label="Eliminar paquete"
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
