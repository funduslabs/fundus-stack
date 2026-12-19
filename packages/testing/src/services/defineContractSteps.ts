import { defineAuthenticationSteps } from "./defineAuthenticationSteps.ts";
import { defineEventSteps } from "./defineEventSteps.ts";
import { defineIsolationSteps } from "./defineIsolationSteps.ts";
import { defineLocalizationSteps } from "./defineLocalizationSteps.ts";
import { defineManifestSteps } from "./defineManifestSteps.ts";
import { defineSystemSteps } from "./defineSystemSteps.ts";
import { defineWebhookSteps } from "./defineWebhookSteps.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";

/**
 * Registers the steps of the contract test suite: the steps of the
 * features in the package's `features/contract/`
 * folder, which a service adds to its Cucumber paths, and the two-tenant
 * steps its own features use. Run `checkContractCoverage` after
 * Cucumber. Call it once from a step file of the service; the world must
 * extend `ExchangeWorld`, and `defineResponseSteps` covers the responses.
 * The features that read the database directly, `dataIsolation` and
 * `deletion`, are database tests: `defineDatabaseContractSteps` registers them.
 *
 * @param options - The running service, its coverage folder and what the optional features need.
 */
export function defineContractSteps(options: IContractSteps): void {
  defineSystemSteps(options);
  defineManifestSteps(options);
  defineAuthenticationSteps(options);
  defineIsolationSteps(options);
  defineEventSteps(options);
  defineWebhookSteps(options);
  defineLocalizationSteps(options);
}
