import type { IClientAuthenticationOfArgs } from "./IClientAuthenticationOfArgs.ts";

/**
 * A token endpoint request: the grant's parameters and the client.
 */
export interface IRequestTokensArgs extends IClientAuthenticationOfArgs {
  /** `grant_type` and its parameters. */
  readonly parameters: Readonly<Record<string, string>>;
}
