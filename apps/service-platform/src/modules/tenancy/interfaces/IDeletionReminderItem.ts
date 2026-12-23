import type { IMailItem } from "../../../interfaces/IMailItem.ts";

/** One tenant or product that waits to be deleted, as the reminder lists it. */
export interface IDeletionReminderItem {
  /** The entry of the mail, with the link to its page of the operators' console. */
  readonly entry: IMailItem;
  /** When operators were last reminded of it, or else since when it waits. */
  readonly since: Date;
}
