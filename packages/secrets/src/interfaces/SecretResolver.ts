import type { IError, IResult } from "@fundusstack/core";
import type { ResolvedSecret } from "./ResolvedSecret.ts";
import type { SecretReference } from "./SecretReference.ts";
import type { SecretResolveContext } from "./SecretResolveContext.ts";

/**
 * Resolves secret references of every configured scheme, made by
 * `createSecretResolver`.
 */
export interface SecretResolver {
  /** Resolves a parsed reference or its text with the provider of its scheme. */
  resolve(
    reference: SecretReference | string,
    context: SecretResolveContext,
  ): Promise<IResult<ResolvedSecret, IError>>;
}
