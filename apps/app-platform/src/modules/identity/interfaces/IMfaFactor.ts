/** One of the user's authenticator apps (`mfa-factors`). */
export interface IMfaFactor {
  /** The app's id. */
  readonly id: string;
  /** The name the user gave it. */
  readonly name: string;
  /** `pending` until its first code is confirmed. */
  readonly status: "pending" | "active";
  /** When it last proved a sign-in, if ever. */
  readonly lastUsedAt: string | null;
}
