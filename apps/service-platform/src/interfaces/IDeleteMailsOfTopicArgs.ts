import type { IMailKind } from "@fundusstack/server-sdk/mail";

/** The waiting mails whose credential stopped working: the kind and what they are about. */
export interface IDeleteMailsOfTopicArgs {
  /** The kind of mail. */
  readonly kind: IMailKind;
  /** What they are about, such as the id of the sign-in or the invitation. */
  readonly topics: readonly string[];
}
