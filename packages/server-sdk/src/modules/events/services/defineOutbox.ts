import {
  createUuidV7,
  err,
  type IEventEnvelope,
  type IError,
  type IResult,
  ok,
} from "@fundusstack/platform-sdk/core";
import type { IRelationshipDeletion, IRelationshipUpdate } from "@fundusstack/platform-sdk";
import type { IEmitEventArgs } from "../interfaces/IEmitEventArgs.ts";
import type { IOutbox } from "../interfaces/IOutbox.ts";
import type { IDefineOutboxArgs } from "../interfaces/IDefineOutboxArgs.ts";
import type { IOutboxPayload } from "../interfaces/IOutboxPayload.ts";
import type { IOutboxTransaction } from "../interfaces/IOutboxTransaction.ts";
import { checkedTableName } from "./checkedTableName.ts";
import { insertMessageStatement } from "./insertMessageStatement.ts";
import { lockTenantRelationshipsStatement } from "./lockTenantRelationshipsStatement.ts";
import { reserveTenantRelationshipsStatement } from "./reserveTenantRelationshipsStatement.ts";

/** How long `reserveQueuedRelationships` keeps relationship changes from the dispatcher by default: the default lease. */
const DEFAULT_RESERVATION_MS = 60_000;

/**
 * Defines a product's outbox: the state change writes its
 * `IEventEnvelope` and its SpiceDB relationship changes into the
 * product's own outbox table, in its own tenant transaction, so they
 * commit together. Every event is queued once per event target, so each
 * target is delivered and retried on its own. Transactions that queue
 * relationship changes of one tenant are serialised from that point on, so
 * the changes are applied in commit order. The relationship types
 * default to those of `@fundusstack/platform-sdk`.
 *
 * @param input - The table, the event targets and the audience of events.
 * @returns The outbox, or `invalid_config` for a table name that is no plain
 *   `<schema>.<table>`, no event target or two targets with the same name.
 */
export function defineOutbox<TUpdate = IRelationshipUpdate, TFilter = IRelationshipDeletion>(
  input: IDefineOutboxArgs,
): IResult<IOutbox<TUpdate, TFilter>, IError<"invalid_config">> {
  const checked = checkedTable(input);
  if (!checked.isOk) return checked;
  const table = checked.value;
  const queue = { table, eventTargets: input.eventTargets };
  const reservationMs = input.reservationMs ?? DEFAULT_RESERVATION_MS;
  return ok({
    table,
    eventTargets: [...input.eventTargets],
    emitEvent: async (transaction, event) => {
      const emitted = createdEvent(input, transaction, event);
      // The event takes the tenant of the transaction, so queueing it cannot fail.
      await queueEvent(queue, transaction, emitted);
      return emitted;
    },
    enqueueEvent: (transaction, event) => queueEvent(queue, transaction, event),
    enqueueRelationshipWrite: async (transaction, write) => {
      if (write.updates.length === 0) return undefined;
      return insertRelationship<TUpdate, TFilter>(table, transaction, {
        kind: "relationshipWrite",
        updates: write.updates,
        ...(write.resource === undefined ? {} : { resource: write.resource }),
      });
    },
    enqueueRelationshipDelete: async (transaction, deletion) =>
      insertRelationship<TUpdate, TFilter>(table, transaction, {
        kind: "relationshipDelete",
        filter: deletion.filter,
        ...(deletion.resource === undefined ? {} : { resource: deletion.resource }),
      }),
    lockQueuedRelationships: (transaction) => lockRelationships(table, transaction),
    reserveQueuedRelationships: async (transaction) => {
      await transaction.execute(
        reserveTenantRelationshipsStatement(table, transaction.tenantId, reservationMs),
      );
    },
  });
}

/** The quoted table name; `invalid_config` for a name that is no plain `<schema>.<table>`, no event target or two targets with the same name. */
function checkedTable(input: IDefineOutboxArgs): IResult<string, IError<"invalid_config">> {
  const checked = checkedTableName(input.table);
  if (!checked.isOk) return checked;
  const { eventTargets } = input;
  if (eventTargets.length === 0) {
    return err({ code: "invalid_config", detail: "An outbox needs at least one event target." });
  }
  if (new Set(eventTargets).size !== eventTargets.length) {
    return err({
      code: "invalid_config",
      detail: "The event targets of an outbox must have distinct names.",
    });
  }
  return checked;
}

/** The event `emitEvent` creates in the transaction's tenant, with the audience the outbox gives it. */
function createdEvent<TType extends string, TData>(
  input: IDefineOutboxArgs,
  transaction: IOutboxTransaction,
  event: IEmitEventArgs<TType, TData>,
): IEventEnvelope<TType, TData> {
  const created = {
    id: createUuidV7(),
    type: event.type,
    tenantId: transaction.tenantId,
    occurredAt: new Date().toISOString(),
    actor: event.actor,
    data: event.data,
    ...(transaction.traceparent === undefined ? {} : { traceparent: transaction.traceparent }),
  };
  const audience = input.audienceOf?.(created);
  return audience === undefined ? created : { ...created, audience };
}

/** Writes one message in the caller's transaction; returns its id. */
async function insert<TUpdate, TFilter>(
  table: string,
  transaction: IOutboxTransaction,
  payload: IOutboxPayload<TUpdate, TFilter>,
): Promise<string> {
  const id = createUuidV7();
  await transaction.execute(insertMessageStatement(table, { tenantId: transaction.tenantId, id, payload }));
  return id;
}

/** Takes the tenant's relationship lock until the transaction ends. */
async function lockRelationships(table: string, transaction: IOutboxTransaction): Promise<void> {
  await transaction.execute(lockTenantRelationshipsStatement(table, transaction.tenantId));
}

/** Writes a relationship message after taking the tenant's relationship lock (`lockTenantRelationshipsStatement`). */
async function insertRelationship<TUpdate, TFilter>(
  table: string,
  transaction: IOutboxTransaction,
  payload: IOutboxPayload<TUpdate, TFilter>,
): Promise<string> {
  await lockRelationships(table, transaction);
  return insert(table, transaction, payload);
}

/** Queues an event once per event target. */
async function queueEvent(
  queue: Pick<IOutbox<unknown, unknown>, "table" | "eventTargets">,
  transaction: IOutboxTransaction,
  event: IEventEnvelope,
): Promise<IResult<void, IError<"invalid_request">>> {
  if (event.tenantId !== transaction.tenantId) {
    return err({
      code: "invalid_request",
      detail: `The event ${event.id} belongs to another tenant than the transaction.`,
    });
  }
  for (const target of queue.eventTargets) {
    await insert(queue.table, transaction, { kind: "event", target, event });
  }
  return ok(undefined);
}
