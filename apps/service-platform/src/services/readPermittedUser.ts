import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import type { IUser } from "../interfaces/IUser.ts";
import type { IReadPermittedUserArgs } from "../interfaces/IReadPermittedUserArgs.ts";
import { readExistingUser } from "./readExistingUser.ts";

/**
 * The check of an operation with the permission `user#<name>`: the user of
 * the path, as `readExistingUser` finds it (`404`), and the permission of the
 * principal on it (`403`).
 *
 * @param context - The request context with the principal and the tenant.
 * @param input - The id of the user and the permission on it.
 * @returns The user, or `not_found`, `permission_missing` or the error of SpiceDB.
 */
export async function readPermittedUser(
  context: IRequestContext,
  input: IReadPermittedUserArgs,
): Promise<IResult<IUser, IRequestError>> {
  const user = await readExistingUser(context, { userId: input.userId });
  if (!user.isOk) return user;
  const resource = { type: "user", id: user.value.id };
  const permitted = await hasResourcePermission(context, { resource, permission: input.permission });
  if (!permitted.isOk) return permitted;
  return permitted.value ? user : err(permissionMissingError());
}
