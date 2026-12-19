import type { IOperationTemplate } from "./IOperationTemplate.ts";

/** What the gateway last read of the OpenAPI document of `service-platform`. */
export interface IPlatformOperationsState {
  /** The paths of the document; absent before the first read succeeded. */
  readonly templates?: readonly IOperationTemplate[];
  /** When the document was last read or its read failed with templates at hand, in milliseconds since the epoch. */
  readonly readAt: number;
}
