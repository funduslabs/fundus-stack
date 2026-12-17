/** How the module proxy keeps the files with a content hash in their name. */
export const MODULE_FILE_CACHE = {
  /** Prefix of the Valkey keys. */
  keyPrefix: "fundus:module-file:",
  /** How long a file stays: a week, renewed by nothing; a file of an old build is not asked for any more. */
  lifetimeMs: 604_800_000,
  /** The largest file kept, 8 MiB; a larger one is served but fetched every time. */
  maxBytes: 8_388_608,
} as const;
