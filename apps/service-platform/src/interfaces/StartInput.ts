import type { IResult } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { ApplicationContext } from "./ApplicationContext.ts";
import type { BackgroundWorkerStarter } from "./BackgroundWorkerStarter.ts";

/**
 * What the composition root (`src/plugins/application.ts`) gives `startApplication`
 * from the modules.
 */
export interface StartInput {
  /** Reads the products' manifests and writes the composed SpiceDB schema (registry); repeated every `durations.manifestRefresh`. */
  readonly refreshProducts: (context: ApplicationContext) => Promise<IResult<void, RequestError>>;
  /** Creates the tenant of `platform.setup` or applies its address, once after the first `refreshProducts` and before `syncEnabledProducts` (tenancy). */
  readonly applySetup: (context: ApplicationContext) => Promise<IResult<void, RequestError>>;
  /** Brings the tenants' enabled products and SpiceDB together once, after the first `refreshProducts` of this start (registry). */
  readonly syncEnabledProducts: (context: ApplicationContext) => Promise<IResult<void, RequestError>>;
  /** Brings the operators in SpiceDB and the identity data of removed operators in line with `platform.operators`, once after `syncEnabledProducts` (identity). */
  readonly syncOperators: (context: ApplicationContext) => Promise<IResult<void, RequestError>>;
  /** Wraps the data keys again that use an older master key, once per start (retried). */
  readonly rewrapDataKeys: (context: ApplicationContext) => Promise<IResult<void, RequestError>>;
  /** Workers started with the outbox dispatcher once the database is migrated (webhook deliveries). */
  readonly workers: readonly BackgroundWorkerStarter[];
}
