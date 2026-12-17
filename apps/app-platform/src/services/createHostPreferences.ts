import { isLanguage, type ITheme } from "@fundusstack/module-sdk";
import type { ICreateHostPreferencesArgs } from "../interfaces/ICreateHostPreferencesArgs.ts";
import type { IHostPreferences } from "../interfaces/IHostPreferences.ts";
import type { IHostPreferencesStore } from "../interfaces/IHostPreferencesStore.ts";
import type { IThemeChoice } from "../interfaces/IThemeChoice.ts";
import { isThemeChoice } from "./isThemeChoice.ts";

/** The key of a user's choices in `localStorage`, followed by the user's id. */
const STORAGE_PREFIX = "fundus.preferences.";

/** The media query of a dark system theme. */
const DARK_QUERY = "(prefers-color-scheme: dark)";

/**
 * The language and theme of the console: what the user saved on the
 * account, else what they chose in this browser, else the session's
 * language and the system's theme. Every
 * change applies at once: to `<html lang data-theme>`, to the modules
 * through `runtime.preferences` (a `system` theme as the `light` or `dark`
 * it resolves to, again whenever the system changes) and to the
 * subscribers, and is kept in this browser for the next visit; saving it on
 * the account is the profile page's part.
 *
 * @param args The user, the session's language, the account's choices and the runtime of the modules.
 * @returns The store of the language and theme.
 */
export function createHostPreferences({
  userId,
  language,
  account,
  runtime,
}: ICreateHostPreferencesArgs): IHostPreferencesStore {
  const key = `${STORAGE_PREFIX}${userId}`;
  let current: IHostPreferences = Object.freeze({
    language,
    theme: "system",
    ...readChoices(key),
    ...account,
  });
  const listeners = new Set<() => void>();
  const dark = typeof matchMedia === "function" ? matchMedia(DARK_QUERY) : undefined;
  const apply = () => {
    document.documentElement.lang = current.language;
    document.documentElement.dataset["theme"] = current.theme;
    runtime.preferences.set({ language: current.language, theme: resolve(current.theme, dark?.matches) });
  };
  dark?.addEventListener("change", apply);
  apply();
  return {
    get: () => current,
    set(changes) {
      const next = { ...current, ...changes };
      if (next.language === current.language && next.theme === current.theme) return;
      current = Object.freeze(next);
      writeChoices(key, { ...readChoices(key), ...changes });
      apply();
      for (const listener of Array.from(listeners)) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

/** The theme a module gets for the user's choice. */
function resolve(theme: IThemeChoice, isSystemDark = false): ITheme {
  if (theme === "system") return isSystemDark ? "dark" : "light";
  return theme;
}

/** What the user chose in this browser; nothing for missing, unreadable or unknown values. */
function readChoices(key: string): Partial<IHostPreferences> {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(key) ?? "{}");
    if (typeof stored !== "object" || stored === null) return {};
    const language = "language" in stored ? stored.language : undefined;
    const theme = "theme" in stored ? stored.theme : undefined;
    return {
      ...(typeof language === "string" && isLanguage(language) ? { language } : {}),
      ...(isThemeChoice(theme) ? { theme } : {}),
    };
  } catch {
    return {};
  }
}

/** Keeps the user's choices in this browser; without storage they last until the page closes. */
function writeChoices(key: string, choices: Partial<IHostPreferences>): void {
  try {
    localStorage.setItem(key, JSON.stringify(choices));
  } catch {
    // Storage may be full or switched off; the choice still applies to this page.
  }
}
