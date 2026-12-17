/**
 * A choice of ids with one id checked or unchecked.
 *
 * @param selected The ids chosen so far.
 * @param id The id whose checkbox changed.
 * @param checked The new state of its checkbox.
 * @returns A new choice; `selected` stays as it is.
 */
export function toggledSelection(
  selected: ReadonlySet<string>,
  id: string,
  checked: boolean | "indeterminate",
): ReadonlySet<string> {
  const next = new Set(selected);
  if (checked === true) next.add(id);
  else next.delete(id);
  return next;
}
