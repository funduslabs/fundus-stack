import type { IApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../errors/platformError.ts";

/** `<slug>.<name>` (`mcp-gateway.use`), the `PermissionId` of the platform API. */
const PERMISSION_ID = /^[a-z][a-z0-9-]*\.[a-z][a-z0-9_]*$/u;

/**
 * Refuses a permission id that is none before it becomes a path segment.
 *
 * @param id - The id to check, in the form `<slug>.<name>`.
 * @returns The id, or `bad_request` when it does not have that form.
 */
export function requirePermissionId(id: string): IResult<string, IApiError> {
  if (!PERMISSION_ID.test(id)) {
    return err(platformError("bad_request", `${JSON.stringify(id)} is not the id of a permission.`));
  }
  return ok(id);
}
