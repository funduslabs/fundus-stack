/** A new service account as the form holds it. */
export interface IServiceAccountDraft {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** The owner; the signed-in user until another is picked. */
  readonly ownerId: string | null;
  /** The last day, `YYYY-MM-DD`, or empty for none. */
  readonly expiresOn: string;
}
