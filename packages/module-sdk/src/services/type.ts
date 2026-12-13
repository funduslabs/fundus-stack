import type { IType } from "../interfaces/IType.ts";

/**
 * A type for TypeScript only: the `props` of a `component` extension point or
 * the `value` of a `value` extension point.
 *
 * ```ts
 * props: type<{ serverId: string }>(),
 * ```
 * @returns An empty object that carries the type.
 */
export function type<TValue>(): IType<TValue> {
  return Object.freeze({});
}
