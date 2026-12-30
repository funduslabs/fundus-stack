/** A new service account as the form holds it. */
export interface IServiceAccountDraft {
  /** The name as typed. */
  readonly name: string;
  /** The description as typed. */
  readonly description: string;
  /** The owner; `null` until one is picked. */
  readonly ownerId: string | null;
  /** The last day, `YYYY-MM-DD`, or empty for none. */
  readonly expiresOn: string;
  /** The ids of the roles the account gets once it exists. */
  readonly roleIds: readonly string[];
  /** The ids of the permissions the account gets once it exists. */
  readonly permissionIds: readonly string[];
}
