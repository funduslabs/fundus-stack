import type { OperationCredential } from "./OperationCredential.ts";
import type { PlatformOperation } from "./PlatformOperation.ts";

/** What the gateway knows of the operations of `service-platform`, from its OpenAPI document. */
export interface PlatformOperations {
  /** What the gateway does with the credential of a request of a method and path. */
  readonly credentialOf: (input: {
    readonly method: string;
    readonly path: string;
  }) => Promise<OperationCredential>;
  /** The operation of a method and path; `undefined` for a path or method the document does not contain. */
  readonly operationOf: (input: {
    readonly method: string;
    readonly path: string;
  }) => Promise<PlatformOperation | undefined>;
}
