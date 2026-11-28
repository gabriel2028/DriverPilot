import React from "react";
import { makeStyles } from "@fluentui/react-components";
import { Sidebar } from "./Sidebar";
import { HeaderBar } from "./HeaderBar";
import { FixedActionBar } from "./FixedActionBar";
import { dpColors } from "../../theme/tokens";

interface AppLayoutProps {
  children: React.ReactNode;
}

const useStyles = makeStyles({
  root: {
    display: "flex",
    width: "100vw",
    height: "100vh",
    overflow: "hidden",
    backgroundColor: dpColors.bgBase,
    color: dpColors.textPrimary,
  },
  contentWrapper: {
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
    height: "100%",
    minWidth: 0,
    overflow: "hidden",
  },
  mainContent: {
    flexGrow: 1,
    overflowY: "auto",
    overflowX: "hidden",
    position: "relative",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
  },
  contentContainer: {
    width: "100%",
    maxWidth: "1600px",
    margin: "0 auto",
    display: "flex",
    flexDirection: "column",
    flexGrow: 1,
  },
});

export const AppLayout: React.FC<AppLayoutProps> = ({ children }) => {
  const styles = useStyles();

  return (
    <div className={styles.root}>
      <Sidebar />
      <div className={styles.contentWrapper}>
        <HeaderBar />
        <main className={styles.mainContent} id="main-content" tabIndex={-1}>
          <div className={styles.contentContainer}>{children}</div>
        </main>
        <FixedActionBar />
      </div>
    </div>
  );
};
