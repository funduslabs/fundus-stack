import { err, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { hasResourcePermission } from "./hasResourcePermission.ts";
import { permissionMissingError } from "../errors/permissionMissingError.ts";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import type { User } from "../interfaces/User.ts";
import type { UserPermissionInput } from "../interfaces/UserPermissionInput.ts";
import { readExistingUser } from "./readExistingUser.ts";

/**
 * The check of an operation with the permission `user#<name>`: the user of
 * the path, as `readExistingUser` finds it (`404`), and the permission of the
 * principal on it (`403`).
 */
export async function readPermittedUser(
  context: RequestContext,
  input: UserPermissionInput,
): Promise<IResult<User, IRequestError>> {
  const user = await readExistingUser(context, { userId: input.userId });
  if (!user.isOk) return user;
  const resource = { type: "user", id: user.value.id };
  const permitted = await hasResourcePermission(context, { resource, permission: input.permission });
  if (!permitted.isOk) return permitted;
  return permitted.value ? user : err(permissionMissingError());
}
