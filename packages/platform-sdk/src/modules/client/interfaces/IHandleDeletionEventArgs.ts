import type { IFetchFunction } from "../../api/interfaces/IFetchFunction.ts";
import type { IEventEnvelope } from "../../core/interfaces/IEventEnvelope.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IServiceCredentials } from "./IServiceCredentials.ts";

/** A platform event a service handles with `handleDeletionEvent`, and how. */
export interface IHandleDeletionEventArgs {
  /**
   * The event of a webhook delivery, after its signature was verified. Every
   * event may be passed: one that asks for no deletion of this service is
   * ignored.
   */
  readonly event: IEventEnvelope;
  /** The platform's base URL. */
  readonly platformUrl: string;
  /** The URL of the domain the demos are below, as for `createPlatformClient`; without it the deletion of a demo cannot be confirmed. */
  readonly demoPlatformUrl?: string;
  /** The service's slug; a product's data is deleted only when the event names it. */
  readonly serviceSlug: string;
  /** The service's credentials (`createServiceCredentials`). */
  readonly credentials: Pick<IServiceCredentials, "forTenant">;
  /**
   * Deletes for good everything the service holds of the tenant: rows, files,
   * search entries and caches; the permissions and relationships in the
   * platform are the platform's to remove. It is called again after
   * a failure and may be called for a tenant it holds nothing of, so running
   * it twice must be safe. Answer `ok` only once everything is deleted: the
   * platform then removes the rest, and nothing brings the data back.
   */
  readonly deleteData: (tenantId: string) => Promise<IResult<unknown, unknown>>;
  /** `fetch` to use for the platform instead of the global one. */
  readonly fetch?: IFetchFunction;
}
