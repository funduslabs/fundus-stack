import type { IAssociatedData } from "../../secrets/interfaces/IAssociatedData.ts";

/**
 * What a wrapped data key is bound to, so it cannot be moved to another owner.
 *
 * @param owner - The owner of the data key, e.g. a tenant id.
 * @returns The associated data to wrap and unwrap the owner's data keys with.
 */
export function dataKeyBindingOf(owner: string): IAssociatedData {
  return { record: "data_key", owner };
}
