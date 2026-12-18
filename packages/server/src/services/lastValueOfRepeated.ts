import { z } from "zod";
import type { ILastValueOfRepeatedArgs } from "../interfaces/ILastValueOfRepeatedArgs.ts";

/**
 * A repeated query parameter (`?a=1&a=2`) arrives as an array. Unless the
 * schema declares the parameter as an array, only its last value counts,
 * as with `Object.fromEntries(url.searchParams)`.
 */
export function lastValueOfRepeated(input: ILastValueOfRepeatedArgs): Record<string, unknown> {
  const shape = input.schema instanceof z.ZodObject ? input.schema.shape : {};
  return Object.fromEntries(
    Object.entries(input.query).map(([name, value]) => [
      name,
      Array.isArray(value) && !expectsArray(shape[name]) ? value.at(-1) : value,
    ]),
  );
}

/** Whether a parameter schema, under `optional`, `default`, `nullable` and the like, is an array. */
function expectsArray(schema: z.ZodType | undefined): boolean {
  let current: unknown = schema;
  while (current instanceof z.ZodType) {
    if (current instanceof z.ZodArray) return true;
    const inner = (current as { readonly def: { readonly innerType?: unknown; readonly in?: unknown } }).def;
    current = inner.innerType ?? inner.in;
  }
  return false;
}
