/**
 * Whether `path` is an absolute path on the page's own origin: it starts
 * with one `/` and has no `\` or control character. The URL parser drops
 * tabs and newlines and reads `\` as `/`, so `"/\t/evil.example"` would
 * otherwise become `//evil.example`, another origin.
 */
export function isOwnOriginPath(path: string): boolean {
  if (!path.startsWith("/") || path.startsWith("//")) return false;
  for (let index = 0; index < path.length; index += 1) {
    const code = path.charCodeAt(index);
    if (code < 0x20 || code === 0x7f || code === 0x5c) return false;
  }
  return true;
}
