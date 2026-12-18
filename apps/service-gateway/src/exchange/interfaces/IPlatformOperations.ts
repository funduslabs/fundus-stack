import type { IOperationCredential } from "./IOperationCredential.ts";
import type { IPlatformOperation } from "./IPlatformOperation.ts";

/** What the gateway knows of the operations of `service-platform`, from its OpenAPI document. */
export interface IPlatformOperations {
  /** What the gateway does with the credential of a request of a method and path. */
  readonly credentialOf: (input: {
    readonly method: string;
    readonly path: string;
  }) => Promise<IOperationCredential>;
  /** The operation of a method and path; `undefined` for a path or method the document does not contain. */
  readonly operationOf: (input: {
    readonly method: string;
    readonly path: string;
  }) => Promise<IPlatformOperation | undefined>;
}
