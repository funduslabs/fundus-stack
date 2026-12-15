import { fieldOf } from "./fieldOf.ts";

/**
 * A field of a module configuration that was not checked yet.
 * @param module The default export of a module's `./module`, or anything else.
 * @param key The name of the field.
 * @returns Its value, `undefined` for anything but an object.
 */
export function fieldOfModule(module: unknown, key: string): unknown {
  return typeof module === "object" && module !== null ? fieldOf(module, key) : undefined;
}
