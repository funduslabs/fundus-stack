import type { ClientAuthenticationFields } from "./ClientAuthenticationFields.ts";

/**
 * The form body of a request whose client must be a service of the installation.
 */
export interface ServiceAuthenticationInput {
  /** The members of the body that carry client authentication. */
  readonly body: ClientAuthenticationFields;
}
