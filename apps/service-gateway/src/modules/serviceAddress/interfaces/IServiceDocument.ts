import type { IServicePath } from "./IServicePath.ts";

/** What the gateway last read of an OpenAPI document of a service. */
export interface IServiceDocument {
  /** The paths of the document; absent while it was never read. */
  readonly paths?: readonly IServicePath[];
  /** When it must be read again, in milliseconds since the epoch. */
  readonly endsAt: number;
}
