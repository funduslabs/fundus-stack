import type { IType } from "./IType.ts";

/**
 * An event type of the realtime channel, as `serverEvent` returns it. It can
 * be received, never published.
 */
export interface IServerEvent<TData = unknown> {
  /** The event type, `<slug>.<resource>.<event>`: `platform.user.deleted`. */
  readonly id: string;
  /** Type of the `data` of the envelope. */
  readonly data: IType<TData>;
}
