import type { IContractSteps } from "./IContractSteps.ts";
import type { IExchangeWorld } from "./IExchangeWorld.ts";

/**
 * A call of every operation that requires credentials with one kind of
 * missing or wrong credentials.
 */
export interface ISweepCredentialOperationsArgs {
  /** The scenario's world. */
  readonly world: IExchangeWorld;
  /** The options of the contract steps. */
  readonly options: IContractSteps;
  /** The `Authorization` header to send; none when `undefined`. */
  readonly authorization?: string;
}
