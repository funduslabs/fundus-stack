/**
 * A Vault path with every segment URL-encoded, for the request URL.
 *
 * @param path - The slash-separated path inside a mount.
 * @returns The path with each segment encoded and the slashes kept.
 */
export function encodeVaultPath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}
