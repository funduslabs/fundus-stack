import type { RECORDING_ATTRIBUTE } from "../constants/RECORDING_ATTRIBUTE.ts";

/** The attribute that marks an element as never recorded; empty for one that is not. */
export type INeverRecordMark = { readonly [TKey in typeof RECORDING_ATTRIBUTE]?: "never-record" };
