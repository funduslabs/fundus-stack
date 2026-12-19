import type { IError, IResult } from "@fundusstack/core";
import type { IResolvedSecret } from "./IResolvedSecret.ts";
import type { ISecretReference } from "./ISecretReference.ts";
import type { ISecretResolveContext } from "./ISecretResolveContext.ts";

/**
 * Resolves secret references with the secret provider, made by
 * `createSecretProviderClient`.
 */
export interface ISecretResolver {
  /** Resolves a parsed reference or its text. */
  resolve(
    reference: ISecretReference | string,
    context: ISecretResolveContext,
  ): Promise<IResult<IResolvedSecret, IError>>;
}
