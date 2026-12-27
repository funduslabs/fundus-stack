import type { components } from "../../../generated/v1.ts";

/** A permission (`permissions`): its id (`<slug>.<name>`, e.g. `mcp-gateway.use`) and attributes. */
export type IPermission = { readonly id: string } & Readonly<components["schemas"]["PermissionsAttributes"]>;
