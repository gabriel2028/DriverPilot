import React from "react";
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
} from "@fluentui/react-components";
import { HardDrive24Regular, Search24Regular, Open20Regular } from "@fluentui/react-icons";
import { DriverItem } from "../../../shared/types/driver.types";
import { EmptyState } from "../../../shared/components/feedback/EmptyState";
import { StatusBadge } from "../../../shared/components/data-display/StatusBadge";
import { useScan } from "../../../app/providers/ScanContext";
import { dpColors } from "../../../shared/theme/tokens";

interface DriversTableProps {
  drivers: DriverItem[];
  isFiltered: boolean;
  onClearFilters: () => void;
  onSelectDriver?: (driver: DriverItem) => void;
}

const useStyles = makeStyles({
  tableContainer: {
    backgroundColor: dpColors.surfaceCard,
    ...shorthands.border("1px", "solid", dpColors.borderDefault),
    ...shorthands.borderRadius("10px"),
    overflowX: "auto",
    marginTop: "16px",
  },
  table: {
    minWidth: "850px",
  },
  headerCell: {
    color: dpColors.textSecondary,
    fontSize: "12px",
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.4px",
    backgroundColor: dpColors.bgSecondary,
    ...shorthands.padding("12px", "14px"),
  },
  cell: {
    color: dpColors.textPrimary,
    fontSize: "13px",
    ...shorthands.padding("12px", "14px"),
    ...shorthands.borderBottom("1px", "solid", dpColors.borderSubtle),
  },
  codeCell: {
    fontFamily: '"Cascadia Code", monospace',
    fontSize: "12px",
    color: "#E5E7EB",
  },
  row: {
    transition: "background-color 0.1s ease",
    cursor: "pointer",
    ":hover": {
      backgroundColor: dpColors.surfaceCardHover,
    },
  },
  viewBtn: {
    color: dpColors.accentPrimary,
    fontWeight: 600,
    fontSize: "12px",
    ":hover": {
      color: dpColors.accentPrimaryHover,
      backgroundColor: "rgba(0, 240, 255, 0.08)",
    },
  },
});

export const DriversTable: React.FC<DriversTableProps> = ({
  drivers,
  isFiltered,
  onClearFilters,
  onSelectDriver,
}) => {
  const styles = useStyles();
  const { requestScan } = useScan();

  if (drivers.length === 0) {
    if (isFiltered) {
      return (
        <EmptyState
          icon={<Search24Regular />}
          title="No se encontraron controladores"
          description="Ningún controlador coincide con la búsqueda o el filtro de estado seleccionado."
          actionLabel="Restablecer filtros"
          onAction={onClearFilters}
        />
      );
    }

    return (
      <EmptyState
        icon={<HardDrive24Regular />}
        title="Todavía no se realizó un análisis de controladores"
        description="La auditoría exhaustiva de versiones instaladas, fechas de compilación del paquete INF y firmas digitales se mostrará tras ejecutar el análisis nativo."
        technicalHint="Inspección de Driver Store y catálogo de Windows: SetupAPI / Win32"
        actionLabel="Analizar mi PC"
        onAction={requestScan}
      />
    );
  }

  return (
    <div className={styles.tableContainer}>
      <Table className={styles.table} aria-label="Tabla de auditoría de controladores">
        <TableHeader>
          <TableRow>
            <TableHeaderCell className={styles.headerCell}>Dispositivo</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Fabricante</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Versión Instalada</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Fecha</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Proveedor</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Firma Digital</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Estado</TableHeaderCell>
            <TableHeaderCell className={styles.headerCell}>Acción</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {drivers.map((item) => (
            <TableRow
              key={item.id}
              className={styles.row}
              onClick={() => onSelectDriver?.(item)}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectDriver?.(item);
                }
              }}
            >
              <TableCell className={styles.cell}>
                <TableCellLayout>{item.deviceName}</TableCellLayout>
              </TableCell>
              <TableCell className={styles.cell}>{item.manufacturer}</TableCell>
              <TableCell className={`${styles.cell} ${styles.codeCell}`}>
                {item.installedVersion}
              </TableCell>
              <TableCell className={styles.cell}>{item.installedDate}</TableCell>
              <TableCell className={styles.cell}>{item.provider}</TableCell>
              <TableCell className={styles.cell}>
                <StatusBadge
                  type={
                    item.signature === "whql"
                      ? "success"
                      : item.signature === "vendor"
                      ? "info"
                      : "warning"
                  }
                  label={
                    item.signature === "whql"
                      ? "WHQL Valid"
                      : item.signature === "vendor"
                      ? "Vendor Signed"
                      : "No Firmado"
                  }
                />
              </TableCell>
              <TableCell className={styles.cell}>
                <StatusBadge
                  type={
                    item.status === "ok"
                      ? "success"
                      : item.status === "outdated"
                      ? "warning"
                      : item.status === "missing" || item.status === "error"
                      ? "error"
                      : "info"
                  }
                  label={
                    item.status === "ok"
                      ? "Actualizado"
                      : item.status === "outdated"
                      ? "Actualización Disp."
                      : item.status === "missing"
                      ? "Sin Controlador"
                      : item.status === "error"
                      ? "Error en Disp."
                      : "Pendiente"
                  }
                />
              </TableCell>
              <TableCell className={styles.cell}>
                <Button
                  appearance="subtle"
                  size="small"
                  icon={<Open20Regular />}
                  className={styles.viewBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDriver?.(item);
                  }}
                  aria-label={`Ver detalles de ${item.deviceName}`}
                >
                  Detalles
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};
