import { checkPermission } from "@fundusstack/authz";
import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { AUTHORIZATION_CONSISTENCY } from "../constants/AUTHORIZATION_CONSISTENCY.ts";
import { INSTALLATION_OBJECT } from "../constants/INSTALLATION_OBJECT.ts";
import { spiceDbFailure } from "./spiceDbFailure.ts";
import { useSpiceDb } from "../clients/useSpiceDb.ts";

/**
 * Whether the request's principal holds the permission `operator` on the
 * installation, decided by SpiceDB for the principal as its own subject
 * (`operator:<id>` for an operator, whose id is derived from its address).
 * The schema lets only an `operator` be a `member` of the installation, so
 * no user and no service account holds it; the code compares no kind of
 * principal (policy 09 § 9.8 (3)).
 *
 * @param context - The request context with the principal.
 * @returns Whether the principal is an operator, or the error of SpiceDB.
 */
export async function hasOperatorPermission(
  context: IRequestContext,
): Promise<IResult<boolean, IRequestError>> {
  const principal = context.principal;
  if (principal === undefined) return ok(false);
  const result = await checkPermission(useSpiceDb(), {
    resource: INSTALLATION_OBJECT,
    permission: "operator",
    subject: { type: principal.type, id: principal.id },
    consistency: AUTHORIZATION_CONSISTENCY,
  });
  return result.isOk ? ok(result.value.isAllowed) : err(spiceDbFailure(result.error));
}
