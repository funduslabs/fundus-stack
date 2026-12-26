import type { StubOAuthRequest } from "./StubOAuthRequest.ts";

/**
 * How the stub authorization server of the tests deviates from its normal behaviour.
 */
export interface StubOAuthOptions {
  /** Entries merged into the Authorization Server Metadata. */
  readonly metadata?: Record<string, unknown>;
  /** Entries merged into the Protected Resource Metadata. */
  readonly resourceMetadata?: Record<string, unknown>;
  /** Whether refresh rotates the refresh token. Default `true`. */
  readonly rotate?: boolean;
  /** Answers a request instead of the stub's routes; `undefined` falls through to them. */
  readonly answer?: (request: StubOAuthRequest) => { status: number; body?: unknown } | undefined;
}
