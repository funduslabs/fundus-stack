/** The attributes of an authenticator app (`mfa-factors`). */
export interface IMfaFactorAttributes {
  /** The name the user gave it. */
  readonly name: string;
  /** Whether its first code was confirmed. */
  readonly status: "pending" | "active";
  /** When it last made a sign-in code. */
  readonly lastUsedAt: string | null;
  /** When it was added. */
  readonly createdAt: string;
}
