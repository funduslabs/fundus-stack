import { checkPermission } from "@fundusstack/authz";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { authorizationConsistency } from "../constants/authorizationConsistency.ts";
import { installationObject } from "../constants/installationObject.ts";
import { unwrapSpiceDb } from "./unwrapSpiceDb.ts";

/**
 * Whether the request's principal holds the permission `operator` on the
 * installation, decided by SpiceDB for the principal as its own subject
 * (`operator:<id>` for an operator, whose id is derived from its address).
 * The schema lets only an `operator` be a `member` of the installation, so
 * no user and no service account holds it; the code compares no kind of
 * principal (policy 09 § 9.8 (3)).
 */
export async function hasOperatorPermission(context: RequestContext): Promise<boolean> {
  const principal = context.principal;
  if (principal === undefined) return false;
  const result = unwrapSpiceDb(
    await checkPermission(context, {
      resource: installationObject,
      permission: "operator",
      subject: { type: principal.type, id: principal.id },
      consistency: authorizationConsistency,
    }),
  );
  return result.allowed;
}
