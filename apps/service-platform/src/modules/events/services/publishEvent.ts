import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { formatTraceparent, type IRequestError } from "@fundusstack/server-sdk/http";
import { actingServiceOf } from "../../../services/actingServiceOf.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { permissionMissingError } from "../../../errors/permissionMissingError.ts";
import { subjectOf } from "../../../services/subjectOf.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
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
 *
 * @param context - The request context.
 * @param input - The event document and the `Idempotency-Key`.
 * @returns Whether the event was accepted or repeated, or why it was refused.
 */
export async function publishEvent(
  context: IRequestContext,
  input: IPublishEventArgs,
): Promise<IResult<Exclude<IEventIntake, { kind: "conflict" }>, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.publish_events" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const produced = await producerOf(context);
  if (!produced.isOk) return produced;
  const producer = produced.value;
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
  const key = { producer, idempotencyKey: input.idempotencyKey };
  const intake = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      recordEvent(transaction, { context, key, payload, traceparent: attributes.traceparent }),
  });
  if (!intake.isOk) return intake;
  if (intake.value.kind === "conflict") {
    return err({ code: "conflict", detail: "Another event was delivered with this Idempotency-Key." });
  }
  return ok(intake.value);
}

/**
 * The service that publishes with the request's service account; `403`
 * `permission_missing` without a subject, for an account of no service and for a
 * service that acts for the account.
 *
 * @param context - The request context.
 * @returns The slug of the service, or the refusal.
 */
async function producerOf(context: IRequestContext): Promise<IResult<string, IRequestError>> {
  const subject = subjectOf(context);
  if (subject === undefined || actingServiceOf(context) !== undefined) return err(permissionMissingError());
  const produced = await producingServiceOf(context, { serviceAccountId: subject.id });
  if (!produced.isOk) return produced;
  return produced.value === undefined ? err(permissionMissingError()) : ok(produced.value);
}

/**
 * Records a delivered event and puts it into the outbox, with the given
 * `traceparent` or else that of the request; a key recorded before is a
 * repetition with the same content and a conflict with other content.
 *
 * @param transaction - The transaction of the tenant.
 * @param input - The request context, the producer's key, the event and its `traceparent`.
 * @returns What became of the event.
 */
async function recordEvent(
  transaction: ITenantTransaction,
  input: {
    readonly context: IRequestContext;
    readonly key: { readonly producer: string; readonly idempotencyKey: string };
    readonly payload: IReceivedEventPayload;
    readonly traceparent: string | undefined;
  },
): Promise<IResult<IEventIntake, IRequestError>> {
  const { context, key, payload } = input;
  const contentHash = contentHashOf(payload);
  const inserted = await insertReceivedEvent(transaction, {
    ...key,
    id: createUuidV7(),
    payload,
    contentHash,
  });
  if (inserted !== undefined) {
    const queued = await enqueueEvent(transaction, {
      ...toEventEnvelope(inserted),
      traceparent: input.traceparent ?? formatTraceparent(context.trace),
    });
    return queued.isOk ? ok({ kind: "accepted", event: inserted }) : queued;
  }
  const earlier = await findReceivedEvent(transaction, key);
  return ok(
    earlier?.contentHash === contentHash ? { kind: "repeated", event: earlier } : { kind: "conflict" },
  );
}
