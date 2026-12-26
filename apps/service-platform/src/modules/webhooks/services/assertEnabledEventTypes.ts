import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { productOfEventType } from "../../../services/productOfEventType.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import type { IAssertEnabledEventTypesArgs } from "../interfaces/IAssertEnabledEventTypesArgs.ts";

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
  context: IWorkContext,
  input: IAssertEnabledEventTypesArgs,
): Promise<IResult<void, IRequestError>> {
  const eventTypes = input.eventTypes ?? [];
  for (const [index, eventType] of eventTypes.entries()) {
    const product = productOfEventType(eventType);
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
