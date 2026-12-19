import type { IPresentedCredential } from "./IPresentedCredential.ts";
import type { IReplaceCredentialsArgs } from "./IReplaceCredentialsArgs.ts";

/** What `exchangeCredential` needs: the request, the credential to exchange and who receives the JWT. */
export interface IExchangeCredentialArgs extends IReplaceCredentialsArgs {
  /** The session cookie or opaque token the client presented. */
  readonly credential: IPresentedCredential;
  /** The `audience` of the JWT: `platform`, or the slug of a product or customer service. */
  readonly receiver: string;
}
