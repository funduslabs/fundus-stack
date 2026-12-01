import type { AuthzResource } from "./AuthzResource.ts";
import type { EventsResource } from "./EventsResource.ts";

/** A domain-shaped client of the platform API (ADR G-0012 §11.2). */
export interface PlatformClient {
  /** The authorisation API, `/authz/*`. */
  readonly authz: AuthzResource;
  /** Event delivery, `POST /events`. */
  readonly events: EventsResource;
}
