import type { IResolvedSecret } from "./IResolvedSecret.ts";
import type { ISecretReference } from "./ISecretReference.ts";
import type { ISecretResolveContext } from "./ISecretResolveContext.ts";
import type { ISecretScheme } from "./ISecretScheme.ts";

/**
 * Resolves the secret references of one scheme against an external store
 * (Vault, Azure Key Vault). Implementations live in their own modules; a
 * missing or forbidden secret rejects with an `Error` that has a code of the
 * registry (`FundusError`); `createSecretResolver` returns it as an `IResult`.
 */
export interface ISecretProvider<TScheme extends ISecretScheme = ISecretScheme> {
  /** The scheme it resolves. */
  readonly scheme: TScheme;
  /** Reads the current value of a reference. */
  resolve(
    reference: Extract<ISecretReference, { readonly scheme: TScheme }>,
    context: ISecretResolveContext,
  ): Promise<IResolvedSecret>;
}
