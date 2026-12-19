import type { IIsAccessTokenOpenArgs } from "./IIsAccessTokenOpenArgs.ts";

/**
 * Names one OAuth access token of a tenant and the time it must still be
 * open at.
 */
export interface IIsOAuthAccessTokenOpenArgs extends IIsAccessTokenOpenArgs {
  /** The tenant of the token. */
  readonly tenantId: string;
}
