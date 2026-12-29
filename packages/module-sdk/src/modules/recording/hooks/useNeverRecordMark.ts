import { useContext } from "react";
import type { INeverRecordMark } from "../interfaces/INeverRecordMark.ts";
import { NeverRecordContext } from "../providers/NeverRecordContext.ts";
import { neverRecordMarkOf } from "../services/neverRecordMarkOf.ts";

/**
 * The mark of what a component renders into a portal, outside the element of
 * the `NeverRecord` around it.
 *
 * @returns The attribute inside an active `NeverRecord`, else no attribute.
 */
export function useNeverRecordMark(): INeverRecordMark {
  return neverRecordMarkOf(useContext(NeverRecordContext));
}
