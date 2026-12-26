import type { IServiceContainer } from "@fundusstack/testing-sdk/environment";
import type { StubPlatform } from "./StubPlatform.ts";

/** What one run of the gateway's features starts once (`startEnvironment`). */
export interface TestEnvironment {
  /** The gateway under test, the run's image of `service-gateway`. */
  readonly gateway: IServiceContainer;
  /** The stand-in for `service-platform` behind it. */
  readonly stubPlatform: StubPlatform;
  /** Stops it all and removes the network. */
  readonly stop: () => Promise<void>;
}
