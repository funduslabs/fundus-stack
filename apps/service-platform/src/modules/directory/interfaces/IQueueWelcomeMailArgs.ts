import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";
import type { IUser } from "../../../interfaces/IUser.ts";

/**
 * The welcome mail of a user an admin created, queued in the transaction that creates it.
 */
export interface IQueueWelcomeMailArgs {
  /** The mails of the change, opened before its transaction. */
  readonly mails: IMailBatch;
  /** The new user. */
  readonly user: IUser;
  /** The default language of the organization, for a user who has chosen none. */
  readonly defaultLanguage: IMailLanguage;
  /** Name of the organization. */
  readonly organizationName: string;
  /** Host of the organization's origin, for the sign-in link. */
  readonly host: string;
}
