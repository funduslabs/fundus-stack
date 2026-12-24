import type { IServicePath } from "./IServicePath.ts";

/** What the gateway last read of an OpenAPI document of a service. */
export interface IServiceDocument {
  /** The paths of the document; absent while none that counts was read. */
  readonly paths?: readonly IServicePath[];
  /** When the paths were read, in milliseconds since the epoch; a read that failed does not change it. */
  readonly readAt: number;
  /** When it must be read again, in milliseconds since the epoch. */
  readonly endsAt: number;
}
