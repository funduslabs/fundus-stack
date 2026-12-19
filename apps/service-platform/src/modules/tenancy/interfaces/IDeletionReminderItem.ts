/** One tenant or product that waits to be deleted, as the reminder lists it. */
export interface IDeletionReminderItem {
  /** The line of the mail. */
  readonly line: string;
  /** When operators were last reminded of it, or else since when it waits. */
  readonly since: Date;
}
