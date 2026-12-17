import type { OperationCredential } from "./OperationCredential.ts";

/** What the gateway knows of the operations of `service-platform`, from its OpenAPI document. */
export interface PlatformOperations {
  /** What the gateway does with the credential of a request of a method and path. */
  readonly credentialOf: (input: {
    readonly method: string;
    readonly path: string;
  }) => Promise<OperationCredential>;
}
