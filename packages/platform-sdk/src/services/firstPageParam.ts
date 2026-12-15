/**
 * The cursor of the first page of a list: none, so the platform starts at
 * the beginning. Typed as a cursor, so TanStack Query knows the type of the
 * page parameter.
 *
 * @returns `undefined`.
 */
export function firstPageParam(): string | undefined {
  return undefined;
}
