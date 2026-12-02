import { World } from "@cucumber/cucumber";
import type {
  FakeOrganization,
  FakePlatform,
  FakePlatformWorld,
  FakePrincipal,
  HttpExchange,
} from "../../src/index.ts";
import { testEnvironment } from "./testEnvironment.ts";

/**
 * The world of a scenario against the fake platform: Cucumber requires a
 * class for it.
 */
export class SampleWorld extends World implements FakePlatformWorld {
  /** Every exchange of the scenario, oldest first. */
  exchanges: HttpExchange[] = [];
  /** Remembered values. */
  values = new Map<string, string>();
  /** Requests started in the background. */
  backgroundRequests: Promise<HttpExchange>[] = [];
  /** The organisations of the scenario by name. */
  readonly organizations = new Map<string, FakeOrganization>();
  /** The principals of the scenario by name. */
  readonly principals = new Map<string, FakePrincipal>();

  /** The fake platform of the run. */
  get fakePlatform(): FakePlatform {
    return testEnvironment.requireFakePlatform();
  }
}
