import type { IApiOperation } from "./IApiOperation.ts";
import type { IExchangeWorld } from "./IExchangeWorld.ts";
import type { IContractSteps } from "./IContractSteps.ts";

/**
 * One request of a contract step.
 */
export interface IContractRequest {
  /** The scenario's world; the exchange is added to its exchanges. */
  readonly world: IExchangeWorld;
  /** The options of the contract steps. */
  readonly options: IContractSteps;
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
  readonly operation?: IApiOperation;
}
