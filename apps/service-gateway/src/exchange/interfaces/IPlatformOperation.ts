import type { IOperationCredential } from "./IOperationCredential.ts";
import type { IOperationHost } from "./IOperationHost.ts";

/** One operation of the platform, as its OpenAPI document describes it. */
export interface IPlatformOperation {
  /** What the gateway does with the credential of a request to it. */
  readonly credential: IOperationCredential;
  /** The kinds of address it is served on: the `servers` of the operation, else those of the document. */
  readonly hosts: ReadonlySet<IOperationHost>;
}
