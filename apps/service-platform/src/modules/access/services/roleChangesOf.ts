import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IRoleChanges } from "../interfaces/IRoleChanges.ts";
import type { IRoleChangesOfArgs } from "../interfaces/IRoleChangesOfArgs.ts";
import type { IRole } from "../../../interfaces/IRole.ts";
import type { IRolesUpdateDocument } from "../interfaces/IRolesUpdateDocument.ts";
import { catalogPermissionIdsOf } from "./catalogPermissionIdsOf.ts";

/**
 * What an update document changes on a role: attributes that differ, and
 * the permissions `relationships.permissions` adds and removes (it
 * replaces the whole set).
 *
 * @param context - The request.
 * @param input - The role, the update document and the transaction.
 * @returns The changes, or the `422` of an unknown permission.
 */
export async function roleChangesOf(
  context: IRequestContext,
  input: IRoleChangesOfArgs,
): Promise<IResult<IRoleChanges, IRequestError>> {
  const { role, document, transaction } = input;
  const { attributes, relationships } = document.data;
  const linkage = relationships?.permissions;
  const wanted =
    linkage === undefined
      ? ok(undefined)
      : await catalogPermissionIdsOf(context, { transaction, entries: linkage.data });
  if (!wanted.isOk) return wanted;
  const ids = wanted.value;
  return ok({
    ...attributeChangesOf(role, attributes),
    added: ids === undefined ? [] : ids.filter((id) => !role.permissionIds.includes(id)),
    removed: ids === undefined ? [] : role.permissionIds.filter((id) => !ids.includes(id)),
  });
}

/**
 * The attributes of an update document that differ from the role's.
 *
 * @param role - The role as it is.
 * @param attributes - The attributes of the update document, if any.
 * @returns The new name and description, each only when it differs.
 */
function attributeChangesOf(
  role: IRole,
  attributes: IRolesUpdateDocument["data"]["attributes"],
): Pick<IRoleChanges, "name" | "description"> {
  return {
    ...(attributes?.name === undefined || attributes.name === role.name ? {} : { name: attributes.name }),
    ...(attributes?.description === undefined || attributes.description === role.description
      ? {}
      : { description: attributes.description }),
  };
}
