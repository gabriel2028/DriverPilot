import { invoke } from "@tauri-apps/api/core";
import { openPath } from "@tauri-apps/plugin-opener";

/**
 * Resuelve la ruta del directorio local de paquetes descargados
 * y lo crea si no existe. Delega al comando Tauri `get_or_create_packages_dir`,
 * que utiliza `app_local_data_dir()` + "Packages".
 *
 * @returns La ruta absoluta del directorio (e.g. `C:\Users\<user>\AppData\Local\com.driverpilot.app\Packages`).
 * @throws Error con mensaje descriptivo si la resolución o creación falla.
 */
export async function getOrCreatePackagesDir(): Promise<string> {
  return await invoke<string>("get_or_create_packages_dir");
}

/**
 * Resuelve, crea (si es necesario) y abre el directorio de paquetes
 * en el Explorador de archivos de Windows.
 *
 * Utiliza el plugin `@tauri-apps/plugin-opener` con permisos acotados
 * exclusivamente a `$APPLOCALDATA/Packages`.
 *
 * @throws Error con mensaje descriptivo si la resolución, creación o apertura falla.
 */
export async function openPackagesDirectory(): Promise<void> {
  const path = await getOrCreatePackagesDir();
  await openPath(path);
}
