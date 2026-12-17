/**
 * A path segment from an id; ids never need it, but nothing else reaches the path.
 *
 * @param id The id.
 * @returns The id, encoded for a path.
 */
export function segment(id: string): string {
  return encodeURIComponent(id);
}
