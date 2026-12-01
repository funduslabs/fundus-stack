import { FundusError } from "@fundusstack/core";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { enqueueEvent } from "../../../shared/outbox/index.ts";
import { findRegisteredProduct } from "../../../shared/products/index.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { EventIntake } from "../interfaces/EventIntake.ts";
import type { PublishEventInput } from "../interfaces/PublishEventInput.ts";
import type { ReceivedEventPayload } from "../interfaces/ReceivedEventPayload.ts";
import { contentHashOf } from "../mappers/contentHashOf.ts";
import { toFundusEvent } from "../mappers/toFundusEvent.ts";
import { findReceivedEvent } from "../repositories/findReceivedEvent.ts";
import { insertReceivedEvent } from "../repositories/insertReceivedEvent.ts";

/**
 * Accepts an event a product delivers from its outbox (ADR G-0012 §5.3):
 * only with a product credential (`403` `forbidden`), of a type in the
 * product's namespace that its manifest declares (`422`). Tenant and
 * source come from the credential. The id is the product's: the first
 * delivery is recorded and put into the outbox, which forwards it to the
 * tenant's webhooks (`accepted`); the same id with the same content again
 * is `repeated` and not processed; with other content it is `409`
 * `conflict`.
 */
export async function publishEvent(
  context: RequestContext,
  input: PublishEventInput,
): Promise<Exclude<EventIntake, { kind: "conflict" }>> {
  const principal = context.principal;
  const product = principal?.type === "product" ? findRegisteredProduct(context, principal.id) : undefined;
  if (product === undefined)
    throw new FundusError("forbidden", "Only product credentials deliver events.", { status: 403 });
  const tenantId = requestTenantOf(context).id;
  const { id, attributes } = input.document.data;
  if (
    !attributes.type.startsWith(`${product.namespace}.`) ||
    !(product.manifest?.events ?? []).includes(attributes.type)
  ) {
    throw new FundusError("validation_failed", `${product.slug} declares no event type ${attributes.type}.`, {
      status: 422,
      details: { source: { pointer: "/data/attributes/type" } },
    });
  }
  const payload: ReceivedEventPayload = {
    type: attributes.type,
    actor: attributes.actor,
    occurredAt: attributes.occurredAt,
    data: attributes.data,
    ...(attributes.audience === undefined ? {} : { audience: attributes.audience }),
  };
  const contentHash = contentHashOf(payload);
  const intake = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<EventIntake> => {
      const inserted = await insertReceivedEvent(transaction, {
        id,
        product: product.slug,
        payload,
        contentHash,
      });
      if (inserted !== undefined) {
        await enqueueEvent(transaction, toFundusEvent(inserted));
        return { kind: "accepted", event: inserted };
      }
      const earlier = await findReceivedEvent(transaction, { eventId: id });
      return earlier?.contentHash === contentHash && earlier.product === product.slug
        ? { kind: "repeated", event: earlier }
        : { kind: "conflict" };
    },
  });
  if (intake.kind === "conflict") {
    throw new FundusError("conflict", "Another event was delivered with this id.", { status: 409 });
  }
  return intake;
}
