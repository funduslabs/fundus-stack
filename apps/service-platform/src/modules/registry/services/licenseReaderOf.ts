import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { LicenseReader } from "../interfaces/LicenseReader.ts";

/**
 * Which licenses the request's principal may read: a product principal
 * those of its own product, a member every license of the organization,
 * anyone else none.
 */
export async function licenseReaderOf(context: RequestContext): Promise<LicenseReader> {
  const principal = context.principal;
  if (principal?.type === "product") return { kind: "product", product: principal.id };
  return (await hasTenantPermission(context, { permission: "member" })) ? { kind: "all" } : { kind: "none" };
}
