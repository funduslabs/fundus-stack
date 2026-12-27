import { World } from "@cucumber/cucumber";
import type {
  IFakeOrganization,
  IFakePlatform,
  IFakePlatformWorld,
  IFakePrincipal,
} from "@fundusstack/testing-sdk/fakes";
import type { IHttpExchange } from "@fundusstack/testing-sdk/steps";
import { testEnvironment } from "./testEnvironment.ts";

/**
 * The world of a scenario against the fake platform: Cucumber requires a
 * class for it.
 */
export class SampleWorld extends World implements IFakePlatformWorld {
  /** Every exchange of the scenario, oldest first. */
  exchanges: IHttpExchange[] = [];
  /** Remembered values. */
  values: Map<string, string> = new Map<string, string>();
  /** Requests started in the background. */
  backgroundRequests: Promise<IHttpExchange>[] = [];
  /** The organisations of the scenario by name. */
  readonly organizations: Map<string, IFakeOrganization> = new Map<string, IFakeOrganization>();
  /** The principals of the scenario by name. */
  readonly principals: Map<string, IFakePrincipal> = new Map<string, IFakePrincipal>();

  /** Adds an exchange to `exchanges`. */
  recordExchange(exchange: IHttpExchange): void {
    this.exchanges.push(exchange);
  }

  /** The fake platform of the run. */
  get fakePlatform(): IFakePlatform {
    return testEnvironment.requireFakePlatform();
  }
}
