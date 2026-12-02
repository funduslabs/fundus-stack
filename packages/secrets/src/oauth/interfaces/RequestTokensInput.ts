import type { ClientAuthenticationInput } from "./ClientAuthenticationInput.ts";

/**
 * A token endpoint request: the grant's parameters and the client.
 */
export interface RequestTokensInput extends ClientAuthenticationInput {
  /** `grant_type` and its parameters. */
  readonly parameters: Readonly<Record<string, string>>;
}
