/**
 * A Vault path with every segment URL-encoded, for the request URL.
 */
export function encodeVaultPath(path: string): string {
  return path.split("/").map(encodeURIComponent).join("/");
}
