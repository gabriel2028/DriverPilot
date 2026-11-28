import { useEffect } from "react";

interface KeyboardShortcuts {
  onScan?: () => void;
  onSearchFocus?: () => void;
  onEscape?: () => void;
}

/**
 * Hook para atajos de teclado del sistema según la especificación:
 * - F5 o Ctrl+R: Solicita análisis
 * - Ctrl+F: Foco a la búsqueda activa
 * - Escape: Cierra modales / drawers
 */
export function useKeyboardShortcut({ onScan, onSearchFocus, onEscape }: KeyboardShortcuts) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "F5" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "r")) {
        event.preventDefault();
        onScan?.();
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f") {
        event.preventDefault();
        onSearchFocus?.();
        return;
      }

      if (event.key === "Escape") {
        onEscape?.();
        return;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onScan, onSearchFocus, onEscape]);
}
