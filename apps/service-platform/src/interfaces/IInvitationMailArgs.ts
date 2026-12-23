import type { IMailLanguage } from "./IMailLanguage.ts";

/**
 * The invitation mail to queue.
 */
export interface IInvitationMailArgs {
  /** Invited address. */
  readonly to: string;
  /** The default language of the organization. */
  readonly language: IMailLanguage;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization, where the invitation is accepted. */
  readonly host: string;
  /** The token for the link. */
  readonly token: string;
  /** The invitation; a mail with a newer link of it replaces a waiting one. */
  readonly invitationId: string;
  /** When the invitation expires, and the mail with it. */
  readonly expiresAt: Date;
}
