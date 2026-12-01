import type { PlatformApi } from "./PlatformApi.ts";
import type { PlatformTransport } from "./PlatformTransport.ts";

/** Input of `createEventsResource`. */
export interface EventsResourceInput {
  /** The client the requests go through. */
  readonly api: PlatformApi;
  /** The client's transport, whose tenant an event must belong to. */
  readonly transport: PlatformTransport;
}
