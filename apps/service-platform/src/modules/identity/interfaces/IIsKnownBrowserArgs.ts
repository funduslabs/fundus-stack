/** What a browser that wants to sign in sent. */
export interface IIsKnownBrowserArgs {
  /** The value of its `KNOWN_BROWSER_COOKIE_NAME` cookie; absent when it sent none. */
  readonly cookie: string | undefined;
  /** The address it wants to sign in with, lower case. */
  readonly email: string;
}
