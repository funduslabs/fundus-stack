import { createUuidV7, err, type IResult, ok } from "@fundusstack/core";
import { formatTraceparent, type IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { enqueueEvent } from "../../../repositories/enqueueEvent.ts";
import { serviceOfEventType } from "../../../services/serviceOfEventType.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import { producingServiceOf } from "../../../services/producingServiceOf.ts";
import type { IEventIntake } from "../interfaces/IEventIntake.ts";
import type { IPublishEventArgs } from "../interfaces/IPublishEventArgs.ts";
import type { IReceivedEventPayload } from "../interfaces/IReceivedEventPayload.ts";
import { contentHashOf } from "./contentHashOf.ts";
import { toEventEnvelope } from "./toEventEnvelope.ts";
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
  context: IRequestContext,
  input: IPublishEventArgs,
): Promise<IResult<Exclude<IEventIntake, { kind: "conflict" }>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.publish_events" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const subject = subjectOf(context);
  if (subject === undefined) return err(permissionMissingError());
  const produced = await producingServiceOf(context, { serviceAccountId: subject.id });
  if (!produced.isOk) return produced;
  const producer = produced.value;
  if (producer === undefined) return err(permissionMissingError());
  const { attributes } = input.document.data;
  if (serviceOfEventType(attributes.type) !== producer) {
    return err({
      code: "validation_failed",
      detail: `An event type of ${producer} starts with its slug.`,
      source: { pointer: "/data/attributes/type" },
    });
  }
  const payload: IReceivedEventPayload = {
    type: attributes.type,
    actor: attributes.actor,
    occurredAt: attributes.occurredAt,
    data: attributes.data,
    ...(attributes.audience === undefined ? {} : { audience: attributes.audience }),
  };
  const contentHash = contentHashOf(payload);
  const key = { producer, idempotencyKey: input.idempotencyKey };
  const intake = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IEventIntake, IRequestError>> => {
      const inserted = await insertReceivedEvent(transaction, {
        ...key,
        id: createUuidV7(),
        payload,
        contentHash,
      });
      if (inserted !== undefined) {
        const queued = await enqueueEvent(transaction, {
          ...toEventEnvelope(inserted),
          traceparent: attributes.traceparent ?? formatTraceparent(context.trace),
        });
        return queued.isOk ? ok({ kind: "accepted", event: inserted }) : queued;
      }
      const earlier = await findReceivedEvent(transaction, key);
      return ok(
        earlier?.contentHash === contentHash ? { kind: "repeated", event: earlier } : { kind: "conflict" },
      );
    },
  });
  if (!intake.isOk) return intake;
  if (intake.value.kind === "conflict") {
    return err({ code: "conflict", detail: "Another event was delivered with this Idempotency-Key." });
  }
  return ok(intake.value);
}
