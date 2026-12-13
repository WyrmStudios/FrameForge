import { invoke } from "@tauri-apps/api/core";

/** Invoke a WFM command. On 401 the v1 token has expired: refresh it once and retry. */
export async function invokeWfm<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  try {
    return await invoke<T>(command, args);
  } catch (e) {
    if (String(e).includes("401")) {
      const refreshed = await invoke("wfm_refresh_token").then(() => true).catch(() => false);
      if (refreshed) return await invoke<T>(command, args);
      throw new Error("Session expired. Please log in again in the Trading tab.");
    }
    throw e;
  }
}
