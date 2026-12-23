import type { IInvitedUser } from "./IInvitedUser.ts";
import type { IMailBatch } from "./IMailBatch.ts";
import type { IMailLanguage } from "./IMailLanguage.ts";

/** The invitation whose mail is queued in the transaction that wrote it, and where it is accepted. */
export interface IQueueInvitationMailArgs extends IInvitedUser {
  /** The mails of the change, opened before its transaction. */
  readonly mails: IMailBatch;
  /** The default language of the organization, the language of the mail. */
  readonly language: IMailLanguage;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization, where the invitation is accepted. */
  readonly host: string;
}
