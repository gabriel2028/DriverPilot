import { invoke } from "@tauri-apps/api/core";

/**
 * Invoca el comando Tauri 'greet' pasando el nombre como parámetro.
 * @param name Nombre ingresado por el usuario.
 * @returns Mensaje de saludo generado en el backend Rust.
 */
export async function greetUser(name: string): Promise<string> {
  return await invoke<string>("greet", { name });
}
