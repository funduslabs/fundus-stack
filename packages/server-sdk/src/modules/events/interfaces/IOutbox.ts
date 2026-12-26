import type { IEventEnvelope, IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IEmitEventArgs } from "./IEmitEventArgs.ts";
import type { IOutboxTransaction } from "./IOutboxTransaction.ts";
import type { IEnqueueRelationshipDeleteArgs } from "./IEnqueueRelationshipDeleteArgs.ts";
import type { IEnqueueRelationshipWriteArgs } from "./IEnqueueRelationshipWriteArgs.ts";

/**
 * A product's outbox (`defineOutbox`): what a state change calls inside its
 * tenant transaction.
 */
export interface IOutbox<TUpdate, TFilter> {
  /** The outbox table, `<schema>.<table>`. */
  readonly table: string;
  /** The names of the event targets. */
  readonly eventTargets: readonly string[];
  /** Creates the event of a state change and queues it for every event target. Returns the event. */
  readonly emitEvent: <TType extends string, TData>(
    transaction: IOutboxTransaction,
    input: IEmitEventArgs<TType, TData>,
  ) => Promise<IEventEnvelope<TType, TData>>;
  /** Queues an existing event of the transaction's tenant, as it is, for every event target; `invalid_request` for an event of another tenant. */
  readonly enqueueEvent: (
    transaction: IOutboxTransaction,
    event: IEventEnvelope,
  ) => Promise<IResult<void, IError<"invalid_request">>>;
  /**
   * Queues relationship updates and returns the message id (for
   * `applyQueuedRelationships`); an empty list queues nothing. Holds the
   * tenant's relationship lock until the transaction ends.
   */
  readonly enqueueRelationshipWrite: (
    transaction: IOutboxTransaction,
    input: IEnqueueRelationshipWriteArgs<TUpdate>,
  ) => Promise<string | undefined>;
  /** Queues the deletion of the relationships a filter selects and returns the message id; holds the lock like a write. */
  readonly enqueueRelationshipDelete: (
    transaction: IOutboxTransaction,
    input: IEnqueueRelationshipDeleteArgs<TFilter>,
  ) => Promise<string>;
  /**
   * Holds the tenant's relationship lock until the transaction ends, as
   * queuing a change does. Rows read afterwards are never older than the
   * queue: a change that is not committed yet is queued after the caller's.
   */
  readonly lockQueuedRelationships: (transaction: IOutboxTransaction) => Promise<void>;
  /**
   * Reserves the relationship changes of the transaction's tenant that no
   * replica holds for the caller, for `reservationMs` (default one minute):
   * the dispatcher's batches leave them alone, so `applyQueuedRelationships`
   * right after the commit applies them itself instead of waiting for a busy
   * replica. Call it at the end of the transaction that queued them, and
   * only when `applyQueuedRelationships` follows the commit. The reservation
   * is a lease: what the caller does not apply, because it crashed or timed
   * out, goes to the dispatcher once it ends.
   */
  readonly reserveQueuedRelationships: (transaction: IOutboxTransaction) => Promise<void>;
}
