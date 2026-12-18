import type { IError, IResult } from "@fundusstack/core";
import type { IResolvedSecret } from "./IResolvedSecret.ts";
import type { ISecretReference } from "./ISecretReference.ts";
import type { ISecretResolveContext } from "./ISecretResolveContext.ts";

/**
 * Resolves secret references of every configured scheme, made by
 * `createSecretResolver`.
 */
export interface ISecretResolver {
  /** Resolves a parsed reference or its text with the provider of its scheme. */
  resolve(
    reference: ISecretReference | string,
    context: ISecretResolveContext,
  ): Promise<IResult<IResolvedSecret, IError>>;
}
