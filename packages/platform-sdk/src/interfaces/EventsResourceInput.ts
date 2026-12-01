import type { PlatformApi } from "./PlatformApi.ts";
import type { TransportFetchInput } from "./TransportFetchInput.ts";

/** Input of `createEventsResource`. */
export interface EventsResourceInput {
  /** The client the requests go through. */
  readonly api: PlatformApi;
  /** How the client sends requests; each delivery pins it to the event's tenant. */
  readonly transport: TransportFetchInput;
}
