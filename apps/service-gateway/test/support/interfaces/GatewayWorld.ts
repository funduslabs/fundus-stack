import type { IExchangeWorld, IHttpExchange } from "@fundusstack/testing-sdk/steps";
import type { PendingRequest } from "./PendingRequest.ts";
import type { TestEnvironment } from "./TestEnvironment.ts";

/** The Cucumber world of a scenario of the gateway's features. */
export interface GatewayWorld extends IExchangeWorld {
  /** What the run started. */
  environment: TestEnvironment;
  /** Random id of the scenario, remembered as `{scenario}`. */
  scenarioId: string;
  /** Values remembered by steps, used as `{name}`. */
  values: Map<string, string>;
  /** Requests started without waiting for their answer, oldest first. */
  backgroundRequests: Promise<IHttpExchange>[];
  /** Every exchange of the scenario, oldest first. */
  exchanges: IHttpExchange[];
  /** Adds an exchange to `exchanges`, also for the steps of `@fundusstack/testing-sdk`. */
  recordExchange: (exchange: IHttpExchange) => void;
  /** What the next request carries. */
  pendingRequest: PendingRequest;
}
