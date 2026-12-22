import type { ISecretQuestion } from "./ISecretQuestion.ts";

/** What a service asks for in a tenant. */
export interface IAskedSecretsArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The service account that asks. */
  readonly consumer: string;
  /** Its questions. */
  readonly questions: readonly ISecretQuestion[];
}
