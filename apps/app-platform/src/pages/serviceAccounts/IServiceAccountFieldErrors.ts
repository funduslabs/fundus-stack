/** What the form that creates a service account says at its fields. */
export interface IServiceAccountFieldErrors {
  /** At the name. */
  readonly name: string | undefined;
  /** At the description. */
  readonly description: string | undefined;
  /** At the owner. */
  readonly owner: string | undefined;
  /** At the expiry. */
  readonly expiresAt: string | undefined;
  /** A refusal that belongs to no field, shown above them. */
  readonly other: string | undefined;
}
