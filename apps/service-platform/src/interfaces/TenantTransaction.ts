import type { PlatformOutbox } from "./PlatformOutbox.ts";
import type { PlatformTransaction } from "./PlatformTransaction.ts";

/**
 * The context of every repository function: an open transaction in which
 * row-level security admits only the rows of `tenantId`. Created by
 * `withTenantTransaction`; repositories still filter by `tenantId`
 * themselves (ADR G-0011 §7.4.2).
 */
export interface TenantTransaction {
  /** The tenant every row read or written belongs to. */
  readonly tenantId: string;
  /** The open transaction. */
  readonly database: PlatformTransaction;
  /** The outbox of the platform, which the transaction writes its messages to. */
  readonly outbox: PlatformOutbox;
  /**
   * Hashes of the sessions and opaque tokens this transaction revokes; what
   * the gateway cached for them is deleted before it commits.
   */
  readonly revokedCredentialHashes: string[];
  /** W3C `traceparent` of the span the work runs in; every event emitted in the transaction carries it. */
  readonly traceparent?: string;
}
