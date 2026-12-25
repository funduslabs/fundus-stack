/** What stands below every mail, in its language, whatever its kind. */
export interface IMailFooter {
  /** That the mail was sent automatically. */
  readonly text: string;
  /** Who is responsible; only below the mails of a demo. */
  readonly controller?: string | undefined;
  /** The privacy notice, when `platform.privacy` asks for its link. */
  readonly privacyNotice?:
    | {
        /** What the link is called. */
        readonly label: string;
        /** Its address. */
        readonly url: string;
      }
    | undefined;
}
