import { defineAuthenticationSteps } from "./defineAuthenticationSteps.ts";
import { defineDatabaseSteps } from "./defineDatabaseSteps.ts";
import { defineDeletionSteps } from "./defineDeletionSteps.ts";
import { defineEventSteps } from "./defineEventSteps.ts";
import { defineIsolationSteps } from "./defineIsolationSteps.ts";
import { defineLocalizationSteps } from "./defineLocalizationSteps.ts";
import { defineManifestSteps } from "./defineManifestSteps.ts";
import { defineModuleSteps } from "./defineModuleSteps.ts";
import { defineSystemSteps } from "./defineSystemSteps.ts";
import { defineWebhookSteps } from "./defineWebhookSteps.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";

/**
 * Registers the steps of the contract test suite (ADR G-0011 §12, ADR
 * G-0013 §3.8): the steps of the features in the package's `contract/`
 * folder, which a service adds to its Cucumber paths, the two-tenant
 * steps its own features use, and, with the `outbox` option, the hooks
 * that check its outbox events. Run `checkContractCoverage` after
 * Cucumber. Call it once from a step file of the service; the world must
 * extend `ExchangeWorld`, and `defineResponseSteps` covers the responses.
 */
export function defineContractSteps(options: ContractStepsInput): void {
  defineSystemSteps(options);
  defineManifestSteps(options);
  defineAuthenticationSteps(options);
  defineDatabaseSteps(options);
  defineIsolationSteps(options);
  defineEventSteps(options);
  defineWebhookSteps(options);
  defineDeletionSteps(options);
  defineLocalizationSteps(options);
  defineModuleSteps(options);
}
