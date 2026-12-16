import type { PlatformTransport } from "./PlatformTransport.ts";
import type { ReceiverOptions } from "./ReceiverOptions.ts";

/**
 * The JWTs of one service (policy § 9.7), each cached until shortly before
 * it expires. Create it once per process and share it.
 */
export interface ServiceCredentials {
  /**
   * The transport for work of the service itself in one tenant, outside a
   * request (`client_credentials`, § 9.7 (3)): `sub` is the service.
   */
  readonly forTenant: (tenantId: string, options?: ReceiverOptions) => PlatformTransport;
  /**
   * The transport for a call while the service handles a request
   * (`token-exchange`, § 9.7 (1)): the JWT it received and verified is
   * exchanged for one of the receiver, which keeps `sub` and `tenantId` and
   * names the service in `act`. The received JWT is never sent on.
   */
  readonly exchange: (receivedJwt: string, options?: ReceiverOptions) => PlatformTransport;
}
