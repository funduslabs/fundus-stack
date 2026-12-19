import type { IPlatformOutbox } from "./IPlatformOutbox.ts";
import type { IPlatformTransaction } from "./IPlatformTransaction.ts";

/**
 * The context of every repository function: an open transaction in which
 * row-level security admits only the rows of `tenantId`. Created by
 * `withTenantTransaction`; repositories still filter by `tenantId`
 * themselves (ADR G-0011 §7.4.2).
 */
export interface ITenantTransaction {
  /** The tenant every row read or written belongs to. */
  readonly tenantId: string;
  /** The open transaction. */
  readonly database: IPlatformTransaction;
  /** The outbox of the platform, which the transaction writes its messages to. */
  readonly outbox: IPlatformOutbox;
  /**
   * Records hashes of the sessions and opaque tokens this transaction
   * revokes; what the gateway cached for them is deleted before it commits.
   */
  readonly recordRevokedCredentials: (hashes: readonly string[]) => void;
  /** W3C `traceparent` of the span the work runs in; every event emitted in the transaction carries it. */
  readonly traceparent?: string;
}
