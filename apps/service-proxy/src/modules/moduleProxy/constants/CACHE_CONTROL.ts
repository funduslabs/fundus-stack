/** The `Cache-Control` of the files of modules. */
export const CACHE_CONTROL = {
  /** A file with a content hash in its name never changes. */
  hashed: "private, max-age=31536000, immutable",
  /** The entry and every other file change with a build: the browser revalidates every time. */
  revalidated: "private, no-cache",
  /** A file served for the checks of the administration is never kept, also not by the browser. */
  checked: "no-store",
} as const;
