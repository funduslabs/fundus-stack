import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IOperationResult, type IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUpdateOrganizationLogoRequest } from "../interfaces/IUpdateOrganizationLogoRequest.ts";
import { logoResultOf } from "./logoResultOf.ts";
import { readUploadedLogo } from "./readUploadedLogo.ts";
import { replaceLogo } from "./replaceLogo.ts";

/**
 * `PATCH /organization/logo`: sets, changes or removes the logo of the
 * organization. Needs `platform.manage_organization` (`403`), before anything
 * of the file is looked at. The file is converted before the transaction
 * starts, which would hold a connection meanwhile.
 *
 * @param context - The request context.
 * @param input - The headers and body of the request.
 * @returns `200` with the logo as stored, or why the change is refused.
 */
export async function updateOrganizationLogoHandler(
  context: IRequestContext,
  input: IUpdateOrganizationLogoRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const tenantId = tenant.value.id;
  const { id, attributes } = input.body.data;
  const sameId = checkDocumentId({ documentId: id, resourceId: tenantId });
  if (!sameId.isOk) return sameId;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_organization" });
  if (!permitted.isOk) return permitted;
  const uploaded =
    attributes.image === null ? ok(undefined) : await readUploadedLogo(context, tenantId, attributes.image);
  if (!uploaded.isOk) return uploaded;
  const stored = await runTenantTransaction(context, {
    tenantId,
    isTenantChanged: true,
    work: (transaction) =>
      replaceLogo(context, transaction, { logo: uploaded.value, ifMatch: input.headers["if-match"] }),
  });
  if (!stored.isOk) return stored;
  return ok(logoResultOf(tenantId, stored.value));
}
