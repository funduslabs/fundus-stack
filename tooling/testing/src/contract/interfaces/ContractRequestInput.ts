import type { ApiOperation } from "../../apiCoverage/interfaces/ApiOperation.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import type { ContractStepsInput } from "./ContractStepsInput.ts";

/**
 * One request of a contract step.
 */
export interface ContractRequestInput {
  /** The scenario's world; the exchange is added to its exchanges. */
  readonly world: ExchangeWorld;
  /** The options of the contract steps. */
  readonly options: ContractStepsInput;
  /** HTTP method. */
  readonly method: string;
  /** `Host` header. */
  readonly host: string;
  /** Path and query string. */
  readonly path: string;
  /** Request headers. */
  readonly headers?: Readonly<Record<string, string>>;
  /** Raw body. */
  readonly body?: string;
  /** The operation the request addresses, when the step knows it; else the recorder's. */
  readonly operation?: ApiOperation;
}
