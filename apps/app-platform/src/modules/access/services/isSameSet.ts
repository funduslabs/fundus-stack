/**
 * Whether a set holds exactly the ids of a list.
 *
 * @param set The set.
 * @param ids The ids, each once.
 * @returns Whether both hold the same ids.
 */
export function isSameSet(set: ReadonlySet<string>, ids: readonly string[]): boolean {
  return set.size === ids.length && ids.every((id) => set.has(id));
}
