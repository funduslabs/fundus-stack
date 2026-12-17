import { createUuidV7, err, type EventEnvelope, type IError, type IResult, ok } from "@fundusstack/core";
import type { DeleteRelationshipsInput, RelationshipUpdate } from "@fundusstack/platform-sdk";
import type { Outbox } from "./interfaces/Outbox.ts";
import type { OutboxInput } from "./interfaces/OutboxInput.ts";
import type { OutboxPayload } from "./interfaces/OutboxPayload.ts";
import type { OutboxTransaction } from "./interfaces/OutboxTransaction.ts";
import { checkedTableName } from "./statements/checkedTableName.ts";
import { insertMessageStatement } from "./statements/insertMessageStatement.ts";
import { lockTenantRelationshipsStatement } from "./statements/lockTenantRelationshipsStatement.ts";
import { reserveTenantRelationshipsStatement } from "./statements/reserveTenantRelationshipsStatement.ts";

/** How long `reserveQueuedRelationships` keeps relationship changes from the dispatcher by default: the default lease. */
const DEFAULT_RESERVATION_MS = 60_000;

/**
 * Defines a product's outbox (ADR G-0011 §8.2): the state change writes its
 * `EventEnvelope` and its SpiceDB relationship changes (§7.4.10) into the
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
export function defineOutbox<TUpdate = RelationshipUpdate, TFilter = DeleteRelationshipsInput>(
  input: OutboxInput,
): IResult<Outbox<TUpdate, TFilter>, IError<"invalid_config">> {
  const checked = checkedTableName(input.table);
  if (!checked.isOk) return checked;
  const table = checked.value;
  if (input.eventTargets.length === 0) {
    return err({ code: "invalid_config", detail: "An outbox needs at least one event target." });
  }
  if (new Set(input.eventTargets).size !== input.eventTargets.length) {
    return err({
      code: "invalid_config",
      detail: "The event targets of an outbox must have distinct names.",
    });
  }

  /** Writes one message in the caller's transaction; returns its id. */
  const insert = async (
    transaction: OutboxTransaction,
    payload: OutboxPayload<TUpdate, TFilter>,
  ): Promise<string> => {
    const id = createUuidV7();
    await transaction.execute(insertMessageStatement(table, { tenantId: transaction.tenantId, id, payload }));
    return id;
  };

  /** Writes a relationship message after taking the tenant's relationship lock (`lockTenantRelationshipsStatement`). */
  const insertRelationship = async (
    transaction: OutboxTransaction,
    payload: OutboxPayload<TUpdate, TFilter>,
  ): Promise<string> => {
    await transaction.execute(lockTenantRelationshipsStatement(table, transaction.tenantId));
    return insert(transaction, payload);
  };

  /** Queues an event once per event target. */
  const queueEvent = async (
    transaction: OutboxTransaction,
    event: EventEnvelope,
  ): Promise<IResult<void, IError<"invalid_request">>> => {
    if (event.tenantId !== transaction.tenantId) {
      return err({
        code: "invalid_request",
        detail: `The event ${event.id} belongs to another tenant than the transaction.`,
      });
    }
    for (const target of input.eventTargets) {
      await insert(transaction, { kind: "event", target, event });
    }
    return ok(undefined);
  };

  return ok({
    table,
    eventTargets: [...input.eventTargets],
    emitEvent: async (transaction, event) => {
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
      const emitted = audience === undefined ? created : { ...created, audience };
      // The event takes the tenant of the transaction, so queueing it cannot fail.
      await queueEvent(transaction, emitted);
      return emitted;
    },
    enqueueEvent: queueEvent,
    enqueueRelationshipWrite: async (transaction, write) => {
      if (write.updates.length === 0) return undefined;
      return insertRelationship(transaction, {
        kind: "relationshipWrite",
        updates: write.updates,
        ...(write.resource === undefined ? {} : { resource: write.resource }),
      });
    },
    enqueueRelationshipDelete: async (transaction, deletion) =>
      insertRelationship(transaction, {
        kind: "relationshipDelete",
        filter: deletion.filter,
        ...(deletion.resource === undefined ? {} : { resource: deletion.resource }),
      }),
    reserveQueuedRelationships: async (transaction) => {
      await transaction.execute(
        reserveTenantRelationshipsStatement(
          table,
          transaction.tenantId,
          input.reservationMs ?? DEFAULT_RESERVATION_MS,
        ),
      );
    },
  });
}
