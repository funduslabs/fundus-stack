import type { IMailAction } from "./IMailAction.ts";
import type { IMailItem } from "./IMailItem.ts";

/**
 * What a system mail says, in its language, before it is rendered as HTML
 * and plain text (`mailHtmlOf`, `mailTextOf`). Every value is text, never
 * markup: the HTML escapes all of it.
 */
export interface IMailMessage {
  /** The subject. */
  readonly subject: string;
  /** The line a mail program shows next to the subject in the list of mails. */
  readonly preview: string;
  /** The heading at the top of the mail. */
  readonly heading: string;
  /** The paragraphs before the code, the button and the list. */
  readonly paragraphs: readonly string[];
  /** A sign-in code, shown large and on its own so it is easy to read and copy. */
  readonly code?: string | undefined;
  /** The button, with the link also written out. */
  readonly action?: IMailAction | undefined;
  /** A list of entries, each with an optional link. */
  readonly items?: readonly IMailItem[] | undefined;
  /** Small print after them, such as what to do with an unexpected mail. */
  readonly notes: readonly string[];
  /**
   * Where the address came from and what it is used for, in a mail to someone
   * who did not give it themselves; the last note, only in the mails of a
   * demo, whose footer names who "we" are.
   */
  readonly addressSource?: string | undefined;
}
