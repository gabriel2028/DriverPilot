import React, { useMemo } from "react";
import { makeStyles, shorthands } from "@fluentui/react-components";
import { DownloadsTable, DownloadedPackage } from "../components/DownloadsTable";

const useStyles = makeStyles({
  container: {
    display: "flex",
    flexDirection: "column",
    width: "100%",
    ...shorthands.gap("16px"),
  },
});

export const DownloadsPage: React.FC = () => {
  const styles = useStyles();

  // Honestidad técnica: sin descargas simuladas.
  const packages: DownloadedPackage[] = useMemo(() => [], []);

  return (
    <div className={styles.container}>
      <DownloadsTable packages={packages} />
    </div>
  );
};
