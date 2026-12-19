import type { IRegisteredProduct } from "../../../interfaces/IRegisteredProduct.ts";

/**
 * The assertion of a jwt-bearer grant and the service that presents it.
 */
export interface IVerifyGrantAssertionArgs {
  /** The signed assertion. */
  readonly assertion: string;
  /** The authenticated service, which must have signed it. */
  readonly service: IRegisteredProduct;
}
