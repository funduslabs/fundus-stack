import { FundusError } from "@fundusstack/core";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { productOfEventType } from "../../../shared/products/productOfEventType.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { EnabledEventTypesInput } from "../interfaces/EnabledEventTypesInput.ts";

/**
 * Throws `422` `validation_failed` with the pointer of the first entry of
 * `eventTypes` of the events of a product (`notes.*`) that is not enabled
 * for the tenant (`isProductEnabled`). The platform's own event types and `*`
 * need no product.
 */
export async function assertEnabledEventTypes(
  context: ApplicationContext,
  input: EnabledEventTypesInput,
): Promise<void> {
  const eventTypes = input.eventTypes ?? [];
  for (const [index, eventType] of eventTypes.entries()) {
    const product = productOfEventType(context, eventType);
    if (product === undefined) continue;
    if (await isProductEnabled(context, { tenantId: input.tenantId, product: product.slug })) continue;
    throw new FundusError("validation_failed", `The product ${product.slug} is not enabled.`, {
      status: 422,
      details: { source: { pointer: `/data/attributes/eventTypes/${index}` } },
    });
  }
}
