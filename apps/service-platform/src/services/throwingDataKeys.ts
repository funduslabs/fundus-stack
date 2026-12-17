import type { DataKeys } from "@fundusstack/secrets";
import type { ThrowingDataKeys } from "../interfaces/ThrowingDataKeys.ts";
import { orThrow } from "./orThrow.ts";

/** `createDataKeys` of `@fundusstack/secrets`, throwing its errors. */
export function throwingDataKeys(dataKeys: DataKeys): ThrowingDataKeys {
  return {
    keyRingOf: async (owner) => orThrow(await dataKeys.keyRingOf(owner)),
    rotate: async (owner) => orThrow(await dataKeys.rotate(owner)),
    rewrap: async (owners) => orThrow(await dataKeys.rewrap(owners)),
    remove: (owner) => dataKeys.remove(owner),
  };
}
