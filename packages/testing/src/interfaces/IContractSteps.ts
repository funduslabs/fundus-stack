import type { IApiCallRecorder } from "./IApiCallRecorder.ts";
import type { IExchangeWorld } from "./IExchangeWorld.ts";
import type { IContractDatabase } from "./IContractDatabase.ts";
import type { IContractDeletion } from "./IContractDeletion.ts";
import type { IContractModules } from "./IContractModules.ts";
import type { IContractOutbox } from "./IContractOutbox.ts";
import type { IContractService } from "./IContractService.ts";
import type { IContractWebhookEndpoint } from "./IContractWebhookEndpoint.ts";

/**
 * Options of `defineContractSteps`: what the contract features need to
 * know about the service under test. Each getter is called by the steps
 * of a scenario, after the service's own `Before` hooks, so it may read
 * the world. A feature whose option is missing fails with a message
 * naming it; a service includes only the contract features that apply.
 */
export interface IContractSteps {
  /**
   * The service's `coverage/` folder: the OpenAPI document of the run
   * (`saveOpenApiDocument`) is read from it, and the two-tenant probes and
   * outbox events are recorded below `contract/` for `checkContractCoverage`.
   */
  readonly coverageDirectory: string;
  /** The running service. */
  readonly service: (world: IExchangeWorld) => IContractService;
  /** Records the contract steps' requests for the API coverage gate, as the service's own steps do. */
  readonly recordApiCall?: IApiCallRecorder;
  /**
   * Run by `Given the service is ready for the contract tests`: sets up
   * what the requests need, e.g. a tenant whose host `hostOf` names.
   */
  readonly prepare?: (world: IExchangeWorld) => Promise<void>;
  /** The manifest the product serves; by default fetched from `/.well-known/fundus-manifest`. */
  readonly manifest?: (world: IExchangeWorld) => Promise<unknown>;
  /** The service's PostgreSQL schema and roles, for the data isolation and module features. */
  readonly database?: (world: IExchangeWorld) => IContractDatabase;
  /**
   * The service's outbox. With it, every step that called an operation
   * which declares `x-fundus-events` records whether one of those events
   * reached the outbox while the step ran, for
   * `checkContractCoverage`.
   */
  readonly outbox?: (world: IExchangeWorld) => IContractOutbox;
  /** The service's endpoint that receives Standard Webhooks, for the webhook feature. */
  readonly webhookEndpoint?: (world: IExchangeWorld) => IContractWebhookEndpoint;
  /**
   * The deletion of the service's data when the platform asks for it, for the
   * deletion feature, which also needs `database` and `webhookEndpoint`.
   */
  readonly deletion?: (world: IExchangeWorld) => IContractDeletion;
  /** The folder of the service's message catalogs (`en.json` and `de.json`, or `en/` and `de/`). */
  readonly messageCatalogs?: string;
  /** The service's internal modules, for the module boundary feature. */
  readonly modules?: IContractModules;
}
