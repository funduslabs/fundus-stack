import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasTenantPermission } from "../../../services/hasTenantPermission.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IIncludeVisibility } from "../interfaces/IIncludeVisibility.ts";

/**
 * What the caller may see of the relationships `include` asks for:
 * assignments with `platform.view_access`, owners and teams with
 * `platform.view_directory`.
 *
 * @param context - The context of the request.
 * @param include - The requested relationships.
 * @returns The visibility, or why the permissions cannot be checked.
 */
export async function includeVisibilityOf(
  context: IRequestContext,
  include: readonly string[],
): Promise<IResult<IIncludeVisibility, IRequestError>> {
  const access = await hasTenantPermission(context, { permission: "platform.view_access" });
  if (!access.isOk) return access;
  const directory = await hasTenantPermission(context, { permission: "platform.view_directory" });
  if (!directory.isOk) return directory;
  return ok({ wanted: new Set(include), canViewAccess: access.value, canViewDirectory: directory.value });
}
