import type { ResolvedSecret } from "./ResolvedSecret.ts";
import type { SecretReference } from "./SecretReference.ts";
import type { SecretResolveContext } from "./SecretResolveContext.ts";
import type { SecretScheme } from "./SecretScheme.ts";

/**
 * Resolves the secret references of one scheme against an external store
 * (Vault, Azure Key Vault). Implementations live in their own modules; a
 * missing or forbidden secret rejects with an `Error` that has a code of the
 * registry (`FundusError`); `createSecretResolver` returns it as an `IResult`.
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
