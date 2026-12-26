import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "./IWorkContext.ts";
import type { IBackgroundWorkerStarter } from "./IBackgroundWorkerStarter.ts";
import type { IOutboxConsumers } from "./IOutboxConsumers.ts";

/**
 * What the composition root (`src/plugins/application.ts`) gives `startApplication`
 * from the modules.
 */
export interface IStartApplicationArgs {
  /** What the modules do with the events of the outbox. */
  readonly outboxConsumers: IOutboxConsumers;
  /** Reads the products' manifests and writes the composed SpiceDB schema (registry); repeated after each `waitForRefresh`. */
  readonly refreshProducts: (context: IWorkContext) => Promise<IResult<void, IRequestError>>;
  /** Waits until the manifests are due again: `durations.manifestRefresh`, or less while a product is off (registry). */
  readonly waitForRefresh: (signal: AbortSignal) => Promise<void>;
  /** Creates the tenant of `platform.setup` or applies its address, once after the first `refreshProducts` and before `syncEnabledProducts` (tenancy). */
  readonly applySetup: (context: IWorkContext) => Promise<IResult<void, IRequestError>>;
  /** Brings the tenants' enabled products and SpiceDB together once, after the first `refreshProducts` of this start (registry). */
  readonly syncEnabledProducts: (context: IWorkContext) => Promise<IResult<void, IRequestError>>;
  /** Brings the operators in SpiceDB and the identity data of removed operators in line with `platform.operators`, once after `syncEnabledProducts` (identity). */
  readonly syncOperators: (context: IWorkContext) => Promise<IResult<void, IRequestError>>;
  /** Wraps the data keys again that use an older master key, once per start (retried). */
  readonly rewrapDataKeys: (context: IWorkContext) => Promise<IResult<void, IRequestError>>;
  /** Workers started with the outbox dispatcher once the database is migrated (webhook deliveries). */
  readonly workers: readonly IBackgroundWorkerStarter[];
}
