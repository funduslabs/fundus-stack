import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * A service that asks for a JWT for a receiver in a tenant.
 */
export interface IAssertReceiverArgs {
  /** The calling service, authenticated. */
  readonly service: IRegisteredProduct;
  /** The tenant the JWT is for, active. */
  readonly tenantId: string;
  /** The slug of the receiver: `platform`, `gateway`, `secret-provider` or another service. */
  readonly audience: string;
  /** Whether the service may still get a JWT for `platform` after its product was disabled: only when it calls for itself. */
  readonly canBeDisabled: boolean;
  /** Whether the receiver may be the secret provider (`secret-provider`): only for the service's own JWT. Default `false`. */
  readonly canReachSecretProvider?: boolean;
}
