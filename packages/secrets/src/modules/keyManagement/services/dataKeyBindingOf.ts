import type { AssociatedData } from "../../../interfaces/AssociatedData.ts";

/** What a wrapped data key is bound to, so it cannot be moved to another owner. */
export function dataKeyBindingOf(owner: string): AssociatedData {
  return { record: "data_key", owner };
}
