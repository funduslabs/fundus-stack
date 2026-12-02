import type { ContractStepsInput } from "./ContractStepsInput.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";

/**
 * A call of every operation that requires credentials with one kind of
 * missing or wrong credentials.
 */
export interface SweepInput {
  /** The scenario's world. */
  readonly world: ExchangeWorld;
  /** The options of the contract steps. */
  readonly options: ContractStepsInput;
  /** The `Authorization` header to send; none when `undefined`. */
  readonly authorization?: string;
}
