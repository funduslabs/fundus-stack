import type { IDevHostSettings } from "../interfaces/IDevHostSettings.ts";
import { isLanguage } from "../languages.ts";
import { fieldOfModule } from "./fieldOfModule.ts";

/**
 * The settings of the development host of a module from the browser's
 * storage, or the defaults: no permissions, English, the light theme.
 * @param slug The slug of the module.
 * @returns The settings.
 */
export function readDevHostSettings(slug: string): IDevHostSettings {
  let stored: unknown;
  try {
    stored = JSON.parse(localStorage.getItem(`fundus-dev-host:${slug}`) ?? "null");
  } catch {
    stored = undefined;
  }
  const permissions = fieldOfModule(stored, "permissions");
  const language = fieldOfModule(stored, "language");
  const theme = fieldOfModule(stored, "theme");
  return {
    permissions: Array.isArray(permissions) ? permissions.filter((entry) => typeof entry === "string") : [],
    language: isLanguage(language) ? language : "en",
    theme: theme === "dark" ? "dark" : "light",
  };
}
