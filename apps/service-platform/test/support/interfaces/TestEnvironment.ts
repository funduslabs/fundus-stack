import type { ServiceProcess } from "@fundusstack/testing";
import type { StubProduct } from "../../stubs/interfaces/StubProduct.ts";
import type { WebhookReceiver } from "../../stubs/interfaces/WebhookReceiver.ts";
import type { StartedContainers } from "./StartedContainers.ts";
import type { TestIdentity } from "./TestIdentity.ts";

/**
 * Everything one test run starts: containers, stubs and the service. Shared
 * by all scenarios of a run; scenarios stay independent through fresh
 * tenants and unique addresses.
 */
export interface TestEnvironment extends StartedContainers {
  /** The service under test. */
  readonly service: ServiceProcess;
  /** The stub product that records requests and verifies platform JWTs. */
  readonly stubProduct: StubProduct;
  /** The webhook receiver that records deliveries. */
  readonly webhookReceiver: WebhookReceiver;
  /** Folder of the run's files: config files and service logs. */
  readonly runDirectory: string;
  /** Folder where service processes write V8 coverage. */
  readonly v8CoverageDirectory: string;
  /** The harness operator and the operator pool. */
  readonly identity: TestIdentity;
}
