import type { IInvitedUser } from "./IInvitedUser.ts";
import type { IMailBatch } from "./IMailBatch.ts";

/** The invitation whose mail is queued in the transaction that wrote it, and where it is accepted. */
export interface IQueueInvitationMailArgs extends IInvitedUser {
  /** The mails of the change, opened before its transaction. */
  readonly mails: IMailBatch;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization, where the invitation is accepted. */
  readonly host: string;
}
