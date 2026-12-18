import type { IPermission } from "@fundusstack/platform-sdk";

/** The permissions of one namespace. */
export interface IPermissionGroup {
  /** `platform` or a product's slug, e.g. `mcp-gateway`. */
  readonly namespace: string;
  /** Its permissions in the catalogue's order. */
  readonly permissions: readonly IPermission[];
}
