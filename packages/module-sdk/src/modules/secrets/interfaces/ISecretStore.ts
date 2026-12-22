import type { ISecretsClient } from "./ISecretsClient.ts";

/** How the hooks of a `SecretField` reach the secrets of the platform and cache them. */
export interface ISecretStore {
  /** The client of the platform API with the user's session. */
  readonly client: ISecretsClient;
  /** The query key of an answer about secrets to this user in this tenant; without parts, the key all of them start with. */
  readonly keyOf: (...parts: readonly unknown[]) => readonly unknown[];
}
