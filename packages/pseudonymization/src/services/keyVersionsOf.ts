import type { KeyVersions } from "../interfaces/KeyVersions.ts";

/** A key versions row as `KeyVersions`. */
export function keyVersionsOf(row: Readonly<Record<string, unknown>> | undefined): KeyVersions {
  const current = Number(row?.["current_version"]);
  const previous = row?.["previous_version"];
  return previous === null || previous === undefined ? { current } : { current, previous: Number(previous) };
}
