import type { IKeyRing } from "@fundusstack/server-sdk/secrets";

/** The keys of a tenant that a value needs before it is stored. */
export interface ISealingKeys {
  /** The key ring that encrypts data keys. */
  readonly keyRing: IKeyRing;
  /** The key of the HMACs that events carry. */
  readonly hmacKey: string;
}
