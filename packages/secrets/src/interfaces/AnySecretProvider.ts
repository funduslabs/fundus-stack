import type { SecretProvider } from "./SecretProvider.ts";
import type { SecretScheme } from "./SecretScheme.ts";

/** A `SecretProvider` of any one scheme. */
export type AnySecretProvider = { [TScheme in SecretScheme]: SecretProvider<TScheme> }[SecretScheme];
