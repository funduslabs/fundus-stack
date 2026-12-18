import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";

/** A key versions row as `IKeyVersions`. */
export function keyVersionsOf(row: Readonly<Record<string, unknown>> | undefined): IKeyVersions {
  const current = Number(row?.["current_version"]);
  const previous = row?.["previous_version"];
  return previous === null || previous === undefined ? { current } : { current, previous: Number(previous) };
}
