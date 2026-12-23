import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";

/**
 * The mails of a change that queued an owner invitation, to send after its commit.
 */
export interface IMailOwnerInvitationArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** The mails of the change. */
  readonly mails: IMailBatch;
}
