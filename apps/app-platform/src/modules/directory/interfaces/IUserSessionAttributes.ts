/** The attributes of a browser session (`sessions`). */
export interface IUserSessionAttributes {
  /** How the user signed in. */
  readonly method: "email_code" | "sso";
  /** Whether it is the session of this page. */
  readonly isCurrent: boolean;
  /** When it was last used. */
  readonly lastActiveAt: string;
  /** The browser, as it names itself. */
  readonly userAgent: string | null;
  /** The address it was last used from. */
  readonly ipAddress: string | null;
  /** When the user signed in. */
  readonly createdAt: string;
}
