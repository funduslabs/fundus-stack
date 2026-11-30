import { authorizationConsistency } from "../../../shared/authorization/index.ts";
import { lookupSubjects } from "../../../shared/clients/spicedb/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import type { License } from "../interfaces/License.ts";

/**
 * The seats a license uses (ADR G-0012 §12.7): distinct active users of
 * the organization who hold the product's `<namespace>.use`, directly,
 * through a role or through a team. None while the license gives no
 * access, or before the product's manifest was ever read.
 */
export async function licenseSeatsOf(context: RequestContext, license: License): Promise<number> {
  const product = findRegisteredProduct(context, license.product);
  if (product?.manifest === undefined) return 0;
  const users = await lookupSubjects(context, {
    resource: { type: "tenant", id: license.tenantId },
    permission: `${product.namespace}_use`,
    subjectType: "user",
    consistency: authorizationConsistency,
  });
  return new Set(users).size;
}
