import type { ProductCallInput } from "./ProductCallInput.ts";

/**
 * What `forwardToProduct` forwards.
 */
export interface ForwardInput extends ProductCallInput {
  /** The product JWT minted for the request. */
  readonly token: string;
}
