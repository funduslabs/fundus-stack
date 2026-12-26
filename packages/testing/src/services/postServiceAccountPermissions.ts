import { spiceDbPermissionNameOf } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { z } from "zod";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { authorizeCaller } from "./authorizeCaller.ts";
import { checkGivenPermission } from "./checkGivenPermission.ts";
import { findServiceAccount } from "./findServiceAccount.ts";
import { readJsonBody } from "./readJsonBody.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { touchRelationships } from "./touchRelationships.ts";

/** The `PermissionLinkageDocument` of the platform. */
const linkageDocumentSchema = z.object({
  data: z.array(z.object({ type: z.literal("permissions"), id: z.string() })),
});

/**
 * `POST /api/platform/v1/organization/service-accounts/{id}/relationships/permissions`:
 * gives a service account permissions on its organisation, additively. Needs
 * `platform.manage_access` (`403`) and every permission given
 * (`403` `permission_not_held`); a permission of the product needs the product
 * enabled (`409` `product_not_enabled`), and an unknown one is `422`. Answers `204`.
 *
 * @param input - The request with its `PermissionLinkageDocument`.
 * @param id - The id of the service account from the path.
 * @returns Nothing once the answer is written, or the error to answer.
 */
export async function postServiceAccountPermissions(
  input: IFakeRequest,
  id: string,
): Promise<IResult<void, IFakeError>> {
  const { state } = input;
  const caller = await authorizeCaller(input, "platform_manage_access");
  if (!caller.isOk) return caller;
  const serviceAccount = findServiceAccount(state, { caller: caller.value, id });
  if (!serviceAccount.isOk) return serviceAccount;
  const body = await readJsonBody(input.request);
  if (!body.isOk) return body;
  const parsed = linkageDocumentSchema.safeParse(body.value);
  if (!parsed.success) {
    return err({
      code: "invalid_request",
      detail: "The body is not a PermissionLinkageDocument.",
      source: { pointer: "/data" },
    });
  }
  const permissions = parsed.data.data.map((linkage) => linkage.id);
  for (const [index, permission] of permissions.entries()) {
    const given = await checkGivenPermission(state, { caller: caller.value, permission, index });
    if (!given.isOk) return given;
  }
  const written = await touchRelationships(
    state,
    permissions.map((permission) => ({
      resource: { type: "tenant", id: caller.value.tenantId },
      relation: `assigned_${spiceDbPermissionNameOf(permission)}`,
      subject: { type: "service_account", id },
    })),
  );
  if (!written.isOk) return err(spiceDbFailure(written.error));
  for (const permission of permissions) serviceAccount.value.permissions.add(permission);
  input.response.writeHead(204).end();
  return ok(undefined);
}
