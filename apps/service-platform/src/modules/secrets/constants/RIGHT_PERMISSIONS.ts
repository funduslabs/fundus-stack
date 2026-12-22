/**
 * The permission of `secrets/folder` and `secrets/secret` that each right
 * is checked with. `list` is `view`, the name policy § 9.8 (8) gives the
 * permission that filters lists.
 */
export const RIGHT_PERMISSIONS = {
  list: "view",
  reveal: "reveal",
  write: "write",
  manage: "manage",
  use: "use",
} as const;
