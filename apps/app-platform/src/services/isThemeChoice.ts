import type { IThemeChoice } from "../interfaces/IThemeChoice.ts";

/**
 * Whether a value is a theme the console offers.
 *
 * @param value A stored or chosen value.
 * @returns `true` for `system`, `light` and `dark`.
 */
export function isThemeChoice(value: unknown): value is IThemeChoice {
  return value === "system" || value === "light" || value === "dark";
}
