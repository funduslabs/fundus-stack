/** The one thing a mail asks its reader to do: a button in HTML, a line with the link in plain text. */
export interface IMailAction {
  /** The text of the button. */
  readonly label: string;
  /** The link, with the scheme of the public addresses. */
  readonly url: string;
}
