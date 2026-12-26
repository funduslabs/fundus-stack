import type { IApiOperation } from "./IApiOperation.ts";
import type { IReceivedResponse } from "./IReceivedResponse.ts";
import type { ISendHttpRequestArgs } from "./ISendHttpRequestArgs.ts";

/**
 * The running service as the contract steps call it: on 127.0.0.1 with an
 * explicit `Host`.
 */
export interface IContractService {
  /** Port of the service on 127.0.0.1. */
  readonly port: number;
  /** `Host` of requests that address no operation (manifest, health, version), e.g. the base host. */
  readonly host: string;
  /** `Host` of a request to this operation, e.g. a tenant host for a tenant operation; `host` by default. */
  readonly hostOf?: (operation: IApiOperation) => string;
  /**
   * Whether the service serves this operation where the scenario calls it;
   * every operation by default. The authentication feature leaves out the
   * others, such as one that exists only at an address inside the
   * installation: the service calls those in a scenario of its own, with the
   * same steps, at the address that serves them, so that each is still called.
   */
  readonly isServed?: (operation: IApiOperation) => boolean;
  /** Sends a request another way than over plain HTTP to `port`, e.g. over mutual TLS to an internal address. */
  readonly send?: (request: ISendHttpRequestArgs) => Promise<IReceivedResponse>;
  /**
   * A bearer token the service accepts. The authentication feature signs
   * its claims with a key the service does not know, so only the signature
   * is wrong; without it the forged token carries made-up claims.
   */
  readonly validToken?: () => Promise<string>;
}
