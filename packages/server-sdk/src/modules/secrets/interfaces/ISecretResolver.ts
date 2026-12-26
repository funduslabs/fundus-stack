import type { IError, IResult } from "@fundusstack/platform-sdk/core";
import type { IResolvedSecret } from "./IResolvedSecret.ts";
import type { ISecretResolveContext } from "./ISecretResolveContext.ts";
import type { ISecretUri } from "@fundusstack/platform-sdk/secrets";

/**
 * Resolves `secret://` references to the values the platform has bound to
 * the calling service, such as the client of the platform's SDK.
 */
export interface ISecretResolver {
  /** Resolves a parsed reference or its text. */
  resolve(
    reference: ISecretUri | string,
    context: ISecretResolveContext,
  ): Promise<IResult<IResolvedSecret, IError>>;
}
