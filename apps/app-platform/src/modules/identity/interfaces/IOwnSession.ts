/** A browser the user is signed in with (`sessions`). */
export interface IOwnSession {
  /** The session's id. */
  readonly id: string;
  /** How the browser signed in. */
  readonly method: "email_code" | "sso";
  /** The session of this page. */
  readonly isCurrent: boolean;
  /** When the browser last made a request. */
  readonly lastActiveAt: string;
  /** The browser, as it described itself. */
  readonly userAgent: string | null;
  /** The shortened address of its last request. */
  readonly ipAddress: string | null;
}
