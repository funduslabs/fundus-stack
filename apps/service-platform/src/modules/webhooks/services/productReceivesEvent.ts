import { productOfEventType } from "../../../shared/products/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { hasLicensedAccess, keepsLicensedData } from "../../registry/index.ts";
import type { ProductEventInput } from "../interfaces/ProductEventInput.ts";

/** Namespace of the license events, which go to the license's own product only. */
const LICENSE_EVENT_PREFIX = "license.";

/**
 * Whether a product may receive an event of a tenant, whatever its
 * subscribers filter: a `license.*` event only when it is about the
 * product's own license (`data.productId`); any other event only when the
 * tenant holds the product's license and the product may still keep the
 * tenant's data (`keepsLicensedData`). Events of a product go to no other
 * product while the tenant has no access to it, and never back to the
 * product itself.
 */
export async function productReceivesEvent(
  context: ApplicationContext,
  input: ProductEventInput,
): Promise<boolean> {
  const { event, product } = input;
  if (event.type.startsWith(LICENSE_EVENT_PREFIX)) return licensedProductOf(event.data) === product;
  const source = productOfEventType(context, event.type);
  if (source?.slug === product) return false;
  if (
    source !== undefined &&
    !(await hasLicensedAccess(context, { tenantId: event.tenantId, product: source.slug }))
  ) {
    return false;
  }
  return keepsLicensedData(context, { tenantId: event.tenantId, product });
}

/** The product a license event is about (`data.productId`), if any. */
function licensedProductOf(data: unknown): unknown {
  return typeof data === "object" && data !== null
    ? (data as Record<string, unknown>)["productId"]
    : undefined;
}
