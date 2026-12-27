import type { IKeyRing } from "@fundusstack/server-sdk/secrets";

/** What the content of a queued mail is encrypted with and bound to. */
export interface IMailEncryptionArgs {
  /** The key ring of the tenant, or of the installation for the operator partition. */
  readonly keyRing: IKeyRing;
  /** The tenant, or the operator partition. */
  readonly tenantId: string;
  /** Id of the mail. */
  readonly id: string;
}
