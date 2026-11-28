import { openUrl } from "@tauri-apps/plugin-opener";

const OFFICIAL_HOSTS = [
  "support.microsoft.com",
  "microsoft.com",
  "nvidia.com",
  "nvidia.es",
  "amd.com",
  "asus.com",
  "intel.com",
  "intel.la",
  "realtek.com",
  "kingston.com",
];

export function isAllowedExternalUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && OFFICIAL_HOSTS.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`),
    );
  } catch {
    return false;
  }
}

export async function openExternalUrl(
  value: string,
  opener: (url: string) => Promise<void> = openUrl,
): Promise<void> {
  if (!isAllowedExternalUrl(value)) {
    throw new Error("El destino no es una URL HTTPS de un dominio oficial permitido.");
  }
  await opener(value);
}
