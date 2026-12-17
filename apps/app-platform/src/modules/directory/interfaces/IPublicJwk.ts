import type { NewServiceAccountCredential } from "@fundusstack/platform-sdk";

/** A public key as the platform takes it: an RSA or EC key as a JSON Web Key. */
export type IPublicJwk = NonNullable<NewServiceAccountCredential["publicKey"]>;
