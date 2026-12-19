import type { IClientAuthenticationFields } from "./IClientAuthenticationFields.ts";

/**
 * The form body of a request whose client must be a service of the installation.
 */
export interface IAuthenticateServiceArgs {
  /** The members of the body that carry client authentication. */
  readonly body: IClientAuthenticationFields;
}
