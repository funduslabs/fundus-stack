import type { IKeyVersions } from "../interfaces/IKeyVersions.ts";

/**
 * A key versions row as `IKeyVersions`.
 *
 * @param row - The row read from the key versions table, `undefined` when there is none.
 * @returns The current version and, while a rotation runs, the previous one.
 */
export function keyVersionsOf(row: Readonly<Record<string, unknown>> | undefined): IKeyVersions {
  const current = Number(row?.["current_version"]);
  const previous = row?.["previous_version"];
  return previous === null || previous === undefined ? { current } : { current, previous: Number(previous) };
}
