import type { IPublicJwk } from "./IPublicJwk.ts";

/** A client credential to create. */
export interface IClientCredentialInput {
  /** Its name, trimmed. */
  readonly name: string;
  /** The public key to register; none for a client secret. */
  readonly publicKey: IPublicJwk | undefined;
}
