import type { ApiOperation } from "../../apiCoverage/interfaces/ApiOperation.ts";

/**
 * The running service as the contract steps call it: on 127.0.0.1 with an
 * explicit `Host`.
 */
export interface ContractService {
  /** Port of the service on 127.0.0.1. */
  readonly port: number;
  /** `Host` of requests that address no operation (manifest, health, version), e.g. the base host. */
  readonly host: string;
  /** `Host` of a request to this operation, e.g. a tenant host for a tenant operation; `host` by default. */
  readonly hostOf?: (operation: ApiOperation) => string;
  /**
   * A bearer token the service accepts. The authentication feature signs
   * its claims with a key the service does not know, so only the signature
   * is wrong; without it the forged token carries made-up claims.
   */
  readonly validToken?: () => Promise<string>;
}
