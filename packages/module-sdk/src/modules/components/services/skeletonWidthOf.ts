/**
 * The width class of a placeholder by its position.
 *
 * @param widths The width classes to take in turn.
 * @param index The position among its neighbours.
 * @returns The class.
 */
export function skeletonWidthOf(widths: readonly string[], index: number): string {
  return widths[index % widths.length] ?? "w-32";
}
