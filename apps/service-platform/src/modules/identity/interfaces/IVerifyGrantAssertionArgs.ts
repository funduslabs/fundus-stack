import type { IClientJwks } from "../../../interfaces/IClientJwks.ts";

/**
 * The assertion of a jwt-bearer grant and the service that presents it.
 */
export interface IVerifyGrantAssertionArgs {
  /** The signed assertion. */
  readonly assertion: string;
  /** The slug of the authenticated service, which must have signed it. */
  readonly service: string;
  /** The public keys configured for the service. */
  readonly jwks: IClientJwks | undefined;
}
