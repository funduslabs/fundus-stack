import { err, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { productOfEventType } from "../../../services/productOfEventType.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { EnabledEventTypesInput } from "../interfaces/EnabledEventTypesInput.ts";

/**
 * Fails with `422` `validation_failed` and the pointer of the first entry of
 * `eventTypes` of the events of a product (`notes.*`) that is not enabled
 * for the tenant (`isProductEnabled`). The platform's own event types and `*`
 * need no product.
 *
 * @param context - The application.
 * @param input - The tenant and the event types.
 * @returns Nothing, or the `422`.
 */
export async function assertEnabledEventTypes(
  context: ApplicationContext,
  input: EnabledEventTypesInput,
): Promise<IResult<void, RequestError>> {
  const eventTypes = input.eventTypes ?? [];
  for (const [index, eventType] of eventTypes.entries()) {
    const product = productOfEventType(context, eventType);
    if (product === undefined) continue;
    if (await isProductEnabled(context, { tenantId: input.tenantId, product: product.slug })) continue;
    return err({
      code: "validation_failed",
      detail: `The product ${product.slug} is not enabled.`,
      source: { pointer: `/data/attributes/eventTypes/${index}` },
    });
  }
  return ok(undefined);
}
