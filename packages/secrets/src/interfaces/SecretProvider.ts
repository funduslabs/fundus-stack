import type { ResolvedSecret } from "./ResolvedSecret.ts";
import type { SecretReference, SecretScheme } from "./SecretReference.ts";
import type { SecretResolveContext } from "./SecretResolveContext.ts";

/**
 * Resolves the secret references of one scheme against an external store
 * (Vault, Azure Key Vault). Implementations live in their own modules; a
 * missing or forbidden secret throws a `FundusError`.
 */
export interface SecretProvider<TScheme extends SecretScheme = SecretScheme> {
  /** The scheme it resolves. */
  readonly scheme: TScheme;
  /** Reads the current value of a reference. */
  resolve(
    reference: Extract<SecretReference, { readonly scheme: TScheme }>,
    context: SecretResolveContext,
  ): Promise<ResolvedSecret>;
}

/** A provider of any scheme. */
export type AnySecretProvider = { [TScheme in SecretScheme]: SecretProvider<TScheme> }[SecretScheme];
