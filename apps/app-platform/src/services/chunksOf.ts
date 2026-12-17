import { IDS_PER_REQUEST } from "../constants/IDS_PER_REQUEST.ts";

/**
 * The ids in chunks of `IDS_PER_REQUEST`.
 *
 * @param ids The ids.
 * @returns The chunks, in order.
 */
export function chunksOf(ids: readonly string[]): string[][] {
  const result: string[][] = [];
  for (let start = 0; start < ids.length; start += IDS_PER_REQUEST) {
    result.push(ids.slice(start, start + IDS_PER_REQUEST));
  }
  return result;
}
