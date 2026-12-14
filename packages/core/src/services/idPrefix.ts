/**
 * Reads the prefix of an id created by `createId`.
 *
 * @param id - The identifier.
 * @returns The prefix, or `undefined` for an id without one.
 */
export function idPrefix(id: string): string | undefined {
  const index = id.indexOf("_");
  return index > 0 ? id.slice(0, index) : undefined;
}
