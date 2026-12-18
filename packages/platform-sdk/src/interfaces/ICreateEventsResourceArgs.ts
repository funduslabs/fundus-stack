import type { IPlatformApi } from "./IPlatformApi.ts";
import type { ICreateTransportFetchArgs } from "./ICreateTransportFetchArgs.ts";

/** Input of `createEventsResource`. */
export interface ICreateEventsResourceArgs {
  /** The client the requests go through. */
  readonly api: IPlatformApi;
  /** How the client sends requests; each delivery pins it to the event's tenant. */
  readonly transport: ICreateTransportFetchArgs;
}
