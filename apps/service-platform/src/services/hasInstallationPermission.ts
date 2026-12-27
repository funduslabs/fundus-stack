import { checkPermission } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IInstallationPermission } from "../interfaces/IInstallationPermission.ts";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import { INSTALLATION_OBJECT } from "../constants/INSTALLATION_OBJECT.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Whether the request's principal holds a permission on the installation,
 * decided by SpiceDB for the principal as its own subject (`operator:<id>`
 * for an operator, whose id is derived from its address). The schema lets
 * only an `operator` be a `member` of the installation and only a
 * `service_account` its `demo_manager`, so no user holds either and no
 * service is an operator; the code compares no kind of principal (policy 09
 * § 9.8 (3)).
 *
 * @param context - The request context with the principal.
 * @param permission - The permission on the installation.
 * @returns Whether the principal holds it, or the error of SpiceDB.
 */
export async function hasInstallationPermission(
  context: IRequestContext,
  permission: IInstallationPermission,
): Promise<IResult<boolean, IRequestError>> {
  const principal = context.principal;
  if (principal === undefined) return ok(false);
  const result = await checkPermission(useSpiceDb(), {
    resource: INSTALLATION_OBJECT,
    permission,
    subject: { type: principal.type, id: principal.id },
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  return result.isOk ? ok(result.value.isAllowed) : err(spiceDbFailure(result.error));
}
