import type { IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import type { WorkContext } from "./WorkContext.ts";
import type { BackgroundWorkerStarter } from "./BackgroundWorkerStarter.ts";
import type { OutboxConsumers } from "./OutboxConsumers.ts";

/**
 * What the composition root (`src/plugins/application.ts`) gives `startApplication`
 * from the modules.
 */
export interface StartInput {
  /** What the modules do with the events of the outbox. */
  readonly outboxConsumers: OutboxConsumers;
  /** Reads the products' manifests and writes the composed SpiceDB schema (registry); repeated every `durations.manifestRefresh`. */
  readonly refreshProducts: (context: WorkContext) => Promise<IResult<void, IRequestError>>;
  /** Creates the tenant of `platform.setup` or applies its address, once after the first `refreshProducts` and before `syncEnabledProducts` (tenancy). */
  readonly applySetup: (context: WorkContext) => Promise<IResult<void, IRequestError>>;
  /** Brings the tenants' enabled products and SpiceDB together once, after the first `refreshProducts` of this start (registry). */
  readonly syncEnabledProducts: (context: WorkContext) => Promise<IResult<void, IRequestError>>;
  /** Brings the operators in SpiceDB and the identity data of removed operators in line with `platform.operators`, once after `syncEnabledProducts` (identity). */
  readonly syncOperators: (context: WorkContext) => Promise<IResult<void, IRequestError>>;
  /** Wraps the data keys again that use an older master key, once per start (retried). */
  readonly rewrapDataKeys: (context: WorkContext) => Promise<IResult<void, IRequestError>>;
  /** Workers started with the outbox dispatcher once the database is migrated (webhook deliveries). */
  readonly workers: readonly BackgroundWorkerStarter[];
}
