import type { ApiCallRecorder } from "../../apiCoverage/interfaces/ApiCallRecorder.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import type { ContractDatabase } from "./ContractDatabase.ts";
import type { ContractDeletion } from "./ContractDeletion.ts";
import type { ContractModules } from "./ContractModules.ts";
import type { ContractOutbox } from "./ContractOutbox.ts";
import type { ContractService } from "./ContractService.ts";
import type { ContractWebhookEndpoint } from "./ContractWebhookEndpoint.ts";

/**
 * Options of `defineContractSteps`: what the contract features need to
 * know about the service under test. Each getter is called by the steps
 * of a scenario, after the service's own `Before` hooks, so it may read
 * the world. A feature whose option is missing fails with a message
 * naming it; a service includes only the contract features that apply.
 */
export interface ContractStepsInput {
  /**
   * The service's `coverage/` folder: the OpenAPI document of the run
   * (`saveOpenApiDocument`) is read from it, and the two-tenant probes and
   * outbox events are recorded below `contract/` for `checkContractCoverage`.
   */
  readonly coverageDirectory: string;
  /** The running service. */
  readonly service: (world: ExchangeWorld) => ContractService;
  /** Records the contract steps' requests for the API coverage gate, as the service's own steps do. */
  readonly recordApiCall?: ApiCallRecorder;
  /**
   * Run by `Given the service is ready for the contract tests`: sets up
   * what the requests need, e.g. a tenant whose host `hostOf` names.
   */
  readonly prepare?: (world: ExchangeWorld) => Promise<void>;
  /** The manifest the product serves; by default fetched from `/.well-known/fundus-manifest`. */
  readonly manifest?: (world: ExchangeWorld) => Promise<unknown>;
  /** The service's PostgreSQL schema and roles, for the data isolation and module features. */
  readonly database?: (world: ExchangeWorld) => ContractDatabase;
  /**
   * The service's outbox. With it, every step that called an operation
   * which declares `x-fundus-events` records whether one of those events
   * reached the outbox while the step ran, for
   * `checkContractCoverage`.
   */
  readonly outbox?: (world: ExchangeWorld) => ContractOutbox;
  /** The service's endpoint that receives Standard Webhooks, for the webhook feature. */
  readonly webhookEndpoint?: (world: ExchangeWorld) => ContractWebhookEndpoint;
  /**
   * The deletion of the service's data when the platform asks for it, for the
   * deletion feature, which also needs `database` and `webhookEndpoint`.
   */
  readonly deletion?: (world: ExchangeWorld) => ContractDeletion;
  /** The folder of the service's message catalogs (`en.json` and `de.json`, or `en/` and `de/`). */
  readonly messageCatalogs?: string;
  /** The service's internal modules, for the module boundary feature. */
  readonly modules?: ContractModules;
}
