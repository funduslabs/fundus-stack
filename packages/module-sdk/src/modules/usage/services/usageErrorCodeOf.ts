import { fieldOf } from "../../../services/fieldOf.ts";
import { isUsageName } from "./isUsageName.ts";

/**
 * The code of an error, if it has one that looks like a code and not like a text.
 *
 * @param error What was thrown.
 * @returns The code, or `undefined`.
 */
export function usageErrorCodeOf(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null) return undefined;
  const code = fieldOf(error, "code");
  return isUsageName(code) ? code : undefined;
}
