import { FundusError } from "@funduslabs/core";

/** `<namespace>.<name>` (`mcp_gateway.use`), the `PermissionId` of the platform API. */
const PERMISSION_ID = /^[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u;

/** Refuses a permission id that is none before it becomes a path segment. */
export function requirePermissionId(id: string): string {
  if (!PERMISSION_ID.test(id)) {
    throw new FundusError("bad_request", `${JSON.stringify(id)} is not the id of a permission.`);
  }
  return id;
}
