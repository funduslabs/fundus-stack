import { World } from "@cucumber/cucumber";
import type {
  FakeOrganization,
  FakePlatform,
  FakePlatformWorld,
  FakePrincipal,
  HttpExchange,
} from "@fundusstack/testing";
import { testEnvironment } from "./testEnvironment.ts";

/**
 * The world of a scenario against the fake platform: Cucumber requires a
 * class for it.
 */
export class SampleWorld extends World implements FakePlatformWorld {
  /** Every exchange of the scenario, oldest first. */
  exchanges: HttpExchange[] = [];
  /** Remembered values. */
  values: Map<string, string> = new Map<string, string>();
  /** Requests started in the background. */
  backgroundRequests: Promise<HttpExchange>[] = [];
  /** The organisations of the scenario by name. */
  readonly organizations: Map<string, FakeOrganization> = new Map<string, FakeOrganization>();
  /** The principals of the scenario by name. */
  readonly principals: Map<string, FakePrincipal> = new Map<string, FakePrincipal>();

  /** The fake platform of the run. */
  get fakePlatform(): FakePlatform {
    return testEnvironment.requireFakePlatform();
  }
}
