import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ProductView } from "../interfaces/ProductView.ts";
import { findLicenses } from "../repositories/findLicenses.ts";

/**
 * Every configured product with the organization's license of it.
 */
export async function productViewsOf(context: RequestContext): Promise<ProductView[]> {
  const tenantId = requestTenantOf(context).id;
  const licenses = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findLicenses(transaction),
  });
  return context.registry.products.map((product) => {
    const license = licenses.find((candidate) => candidate.product === product.slug);
    return { product, ...(license === undefined ? {} : { license }) };
  });
}
