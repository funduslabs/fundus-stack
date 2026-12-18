import type { IAssociatedData } from "../../../interfaces/IAssociatedData.ts";

/** What a wrapped data key is bound to, so it cannot be moved to another owner. */
export function dataKeyBindingOf(owner: string): IAssociatedData {
  return { record: "data_key", owner };
}
