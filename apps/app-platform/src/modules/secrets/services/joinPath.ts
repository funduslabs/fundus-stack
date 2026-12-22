/**
 * The path of a folder inside another one.
 *
 * @param path The path of the outer folder, e.g. `/payments` or `/`.
 * @param name The name, or the path, below it, e.g. `db` or `/db`.
 * @returns The path of the inner folder, e.g. `/payments/db`.
 */
export function joinPath(path: string, name: string): string {
  const inner = name.replace(/^\/+/u, "");
  if (inner === "") return path;
  return path === "/" ? `/${inner}` : `${path}/${inner}`;
}
