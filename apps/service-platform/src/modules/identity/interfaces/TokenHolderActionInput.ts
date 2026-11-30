import type { TokenAction } from "./TokenAction.ts";
import type { TokenHolder } from "./TokenHolder.ts";

/**
 * Whether the request's principal may act on the tokens of a holder.
 */
export interface TokenHolderActionInput {
  /** The user or service account of the path. */
  readonly holder: TokenHolder;
  /** What is done. */
  readonly action: TokenAction;
}
