/**
 * The paths of a folder and of every folder above it.
 *
 * @param path The path of the folder, e.g. `/payments/db`.
 * @returns The paths from the root down, e.g. `/`, `/payments` and `/payments/db`.
 */
export function folderPathsTo(path: string): readonly string[] {
  const segments = path.split("/").filter((segment) => segment !== "");
  return ["/", ...segments.map((_, index) => `/${segments.slice(0, index + 1).join("/")}`)];
}
