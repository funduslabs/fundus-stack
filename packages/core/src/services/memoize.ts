import type { IMemoized } from "../interfaces/IMemoized.ts";

/**
 * Makes a function without parameters run once (07 Code style § 7.12 (4)).
 * A call that throws stores nothing. A returned promise is stored as it is,
 * so an async function reports its failure as an `IResult`, or calls
 * `reset`, to be tried again.
 *
 * @param create - Creates the shared value.
 * @returns The function that returns it, with `reset`.
 */
export function memoize<TValue>(create: () => TValue): IMemoized<TValue> {
  let created: { readonly value: TValue } | undefined;
  const memoized = (): TValue => {
    created ??= { value: create() };
    return created.value;
  };
  const reset = (): void => {
    created = undefined;
  };
  return Object.assign(memoized, { reset });
}
