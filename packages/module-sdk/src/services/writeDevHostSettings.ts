import type { IDevHostSettings } from "../interfaces/IDevHostSettings.ts";

/**
 * Keeps the settings of the development host of a module across reloads.
 * @param slug The slug of the module.
 * @param settings The settings.
 */
export function writeDevHostSettings(slug: string, settings: IDevHostSettings): void {
  try {
    localStorage.setItem(`fundus-dev-host:${slug}`, JSON.stringify(settings));
  } catch {
    // Storage is not available (a private window): the settings last until the next reload.
  }
}
