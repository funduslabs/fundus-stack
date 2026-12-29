import type { INeverRecordMark } from "../interfaces/INeverRecordMark.ts";

/**
 * The attribute of an element for the mark "never record".
 *
 * @param isNeverRecorded Whether the element is never recorded.
 * @returns The attribute, or no attribute.
 */
export function neverRecordMarkOf(isNeverRecorded: boolean): INeverRecordMark {
  return isNeverRecorded ? { "data-recording": "never-record" } : {};
}
