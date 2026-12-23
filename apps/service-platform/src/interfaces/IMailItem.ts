/** An entry of a list in a mail, such as one deletion that waits. */
export interface IMailItem {
  /** What the entry says. */
  readonly text: string;
  /** The page of the entry, if it has one. */
  readonly url?: string | undefined;
}
