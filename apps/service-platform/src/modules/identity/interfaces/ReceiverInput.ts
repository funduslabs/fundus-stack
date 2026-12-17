import type { RegisteredProduct } from "../../../shared/products/interfaces/RegisteredProduct.ts";

/**
 * A service that asks for a JWT for a receiver in a tenant.
 */
export interface ReceiverInput {
  /** The calling service, authenticated. */
  readonly service: RegisteredProduct;
  /** The tenant the JWT is for, active. */
  readonly tenantId: string;
  /** The slug of the receiver: `platform` or another service. */
  readonly audience: string;
  /** Whether the service may still get a JWT for `platform` after its product was disabled: only when it calls for itself. */
  readonly mayBeDisabled: boolean;
}
