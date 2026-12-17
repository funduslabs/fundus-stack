import type { PlatformFetch } from "@fundusstack/module-sdk";
import { ifMatchOf } from "../../../services/ifMatchOf.ts";
import { segment } from "../../../services/segment.ts";
import { sendJsonApi } from "../../../services/sendJsonApi.ts";
import type { IUpdateRoleArgs } from "../interfaces/IUpdateRoleArgs.ts";
import { permissionLinkageOf } from "./permissionLinkageOf.ts";

/**
 * Changes a role (`PATCH /roles/{id}` with `If-Match`): its name and
 * description (custom roles only), its permissions (the whole set), or both.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The role as read and what changes.
 */
export async function updateRole(fetch: PlatformFetch, input: IUpdateRoleArgs): Promise<void> {
  const attributes = {
    ...(input.name === undefined ? {} : { name: input.name }),
    ...(input.description === undefined ? {} : { description: input.description }),
  };
  const relationships =
    input.permissionIds === undefined
      ? {}
      : { relationships: { permissions: { data: permissionLinkageOf(input.permissionIds) } } };
  await sendJsonApi(fetch, {
    method: "PATCH",
    path: `/roles/${segment(input.id)}`,
    ...ifMatchOf(input),
    body: {
      data: {
        type: "roles",
        id: input.id,
        ...(Object.keys(attributes).length === 0 ? {} : { attributes }),
        ...relationships,
      },
    },
  });
}
