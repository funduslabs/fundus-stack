import type { OperationCredential } from "./OperationCredential.ts";

/** One path of the platform's OpenAPI document. */
export interface OperationTemplate {
  /** The segments of the path template; `undefined` where it has a parameter. */
  readonly segments: readonly (string | undefined)[];
  /** What the gateway does with the credential, by method (lower case). */
  readonly methods: ReadonlyMap<string, OperationCredential>;
}
