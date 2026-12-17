import type { OperationCredential } from "./OperationCredential.ts";
import type { OperationHost } from "./OperationHost.ts";

/** One operation of the platform, as its OpenAPI document describes it. */
export interface PlatformOperation {
  /** What the gateway does with the credential of a request to it. */
  readonly credential: OperationCredential;
  /** The kinds of address it is served on: the `servers` of the operation, else those of the document. */
  readonly hosts: ReadonlySet<OperationHost>;
}
