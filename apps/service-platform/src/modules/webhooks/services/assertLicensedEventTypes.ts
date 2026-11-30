import { FundusError } from "@fundusstack/core";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { productOfEventType } from "../../../shared/products/index.ts";
import { hasLicensedAccess } from "../../registry/index.ts";
import type { LicensedEventTypesInput } from "../interfaces/LicensedEventTypesInput.ts";

/**
 * Throws `422` `validation_failed` with the pointer of the first entry of
 * `eventTypes` in the namespace of a product (`notes.*`) whose license
 * gives the tenant no access (`hasLicensedAccess`). The platform's own
 * event types and `*` need no license.
 */
export async function assertLicensedEventTypes(
  context: ApplicationContext,
  input: LicensedEventTypesInput,
): Promise<void> {
  const eventTypes = input.eventTypes ?? [];
  for (const [index, eventType] of eventTypes.entries()) {
    const product = productOfEventType(context, eventType);
    if (product === undefined) continue;
    if (await hasLicensedAccess(context, { tenantId: input.tenantId, product: product.slug })) continue;
    throw new FundusError("validation_failed", `The organization holds no license of ${product.slug}.`, {
      status: 422,
      details: { source: { pointer: `/data/attributes/eventTypes/${index}` } },
    });
  }
}
