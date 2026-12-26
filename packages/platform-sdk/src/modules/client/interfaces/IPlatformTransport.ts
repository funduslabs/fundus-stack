import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IPlatformCredential } from "./IPlatformCredential.ts";

/**
 * A server transport that sends a bearer token: a JWT of
 * the service for one tenant (`createServiceCredentials(…).forTenant(tenantId)`)
 * one exchanged for the caller of the current request
 * (`createServiceCredentials(…).exchange(receivedJwt)`), or one for a user
 * outside a request (`createServiceCredentials(…).forUser(tenantId, userId)`).
 */
export interface IPlatformTransport {
  /** The credential for the next request. */
  readonly credential: () => Promise<IResult<IPlatformCredential, IApiError>>;
  /**
   * Drops a credential the platform answered `401` to, so the next
   * `credential()` gets a new one; the request is then sent once more.
   * Absent for credentials that cannot be renewed.
   */
  readonly renew?: (rejected: IPlatformCredential) => void;
}
