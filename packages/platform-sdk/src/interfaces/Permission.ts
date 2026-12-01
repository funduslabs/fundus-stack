import type { components } from "../openapi/v1.ts";

/** A permission (`permissions`): its id (`<namespace>.<name>`, e.g. `mcp_gateway.use`) and attributes. */
export type Permission = { readonly id: string } & Readonly<components["schemas"]["PermissionsAttributes"]>;
