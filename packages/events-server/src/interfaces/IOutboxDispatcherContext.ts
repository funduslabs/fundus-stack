import type { ICreateOutboxDispatcherArgs } from "./ICreateOutboxDispatcherArgs.ts";

/** What the parts of `createOutboxDispatcher` share: its arguments, the table and the settings with their defaults. */
export interface IOutboxDispatcherContext<TUpdate, TFilter> {
  /** The arguments of `createOutboxDispatcher`. */
  readonly input: ICreateOutboxDispatcherArgs<TUpdate, TFilter>;
  /** The quoted name of the outbox table. */
  readonly table: string;
  /** The settings of `input`, each with its default (`OUTBOX_DISPATCHER_DEFAULTS`). */
  readonly settings: Required<
    Pick<
      ICreateOutboxDispatcherArgs<TUpdate, TFilter>,
      "batchSize" | "maxAttempts" | "leaseMs" | "retryMs" | "pollMs" | "retentionMs"
    >
  >;
}
