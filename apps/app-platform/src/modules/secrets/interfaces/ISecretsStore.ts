import type { ISecretsClient } from "./ISecretsClient.ts";

/** How the hooks of the secret pages reach the secrets of the platform and cache them. */
export interface ISecretsStore {
  /** The client of the platform API with the session of the page. */
  readonly client: ISecretsClient;
  /** The query key of an answer about secrets to this user; without parts, the key all of them start with. */
  readonly keyOf: (...parts: readonly unknown[]) => readonly unknown[];
}
