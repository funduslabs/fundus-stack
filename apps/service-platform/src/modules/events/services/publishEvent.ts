import { createUuidV7, FundusError } from "@fundusstack/core";
import { formatTraceparent } from "@fundusstack/server";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { permissionMissingError } from "../../../shared/authorization/permissionMissingError.ts";
import { subjectOf } from "../../../shared/authorization/subjectOf.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { enqueueEvent } from "../../../shared/outbox/enqueueEvent.ts";
import { serviceOfEventType } from "../../../shared/outbox/serviceOfEventType.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import { producingServiceOf } from "../../../services/producingServiceOf.ts";
import type { EventIntake } from "../interfaces/EventIntake.ts";
import type { PublishEventInput } from "../interfaces/PublishEventInput.ts";
import type { ReceivedEventPayload } from "../interfaces/ReceivedEventPayload.ts";
import { contentHashOf } from "../mappers/contentHashOf.ts";
import { toEventEnvelope } from "../mappers/toEventEnvelope.ts";
import { findReceivedEvent } from "../repositories/findReceivedEvent.ts";
import { insertReceivedEvent } from "../repositories/insertReceivedEvent.ts";

/**
 * Accepts an event a service delivers from its outbox: the service account
 * needs `platform.publish_events` in the tenant of its token (`403`
 * `permission_missing`), which the services of the installation and the
 * accounts of the customer services hold. The type starts with the slug of
 * the producing service (`422`; § 8.11). The platform assigns the id. The
 * first delivery with an `Idempotency-Key` is recorded and put into the
 * outbox, which forwards it to the tenant's webhooks (`accepted`), with the
 * `traceparent` of the span that published it, or else of this request, which is
 * no part of its content; the same
 * producer's key with the same content again is `repeated` and not
 * processed; with other content it is `409` `conflict`.
 */
export async function publishEvent(
  context: RequestContext,
  input: PublishEventInput,
): Promise<Exclude<EventIntake, { kind: "conflict" }>> {
  await assertTenantPermission(context, { permission: "platform.publish_events" });
  const tenantId = requestTenantOf(context).id;
  const subject = subjectOf(context);
  if (subject === undefined) throw permissionMissingError();
  const producer = await producingServiceOf(context, { serviceAccountId: subject.id });
  if (producer === undefined) throw permissionMissingError();
  const { attributes } = input.document.data;
  if (serviceOfEventType(attributes.type) !== producer) {
    throw new FundusError("validation_failed", `An event type of ${producer} starts with its slug.`, {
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
  const key = { producer, idempotencyKey: input.idempotencyKey };
  const intake = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<EventIntake> => {
      const inserted = await insertReceivedEvent(transaction, {
        ...key,
        id: createUuidV7(),
        payload,
        contentHash,
      });
      if (inserted !== undefined) {
        await enqueueEvent(transaction, {
          ...toEventEnvelope(inserted),
          traceparent: attributes.traceparent ?? formatTraceparent(context.trace),
        });
        return { kind: "accepted", event: inserted };
      }
      const earlier = await findReceivedEvent(transaction, key);
      return earlier?.contentHash === contentHash
        ? { kind: "repeated", event: earlier }
        : { kind: "conflict" };
    },
  });
  if (intake.kind === "conflict") {
    throw new FundusError("conflict", "Another event was delivered with this Idempotency-Key.", {
      status: 409,
    });
  }
  return intake;
}
