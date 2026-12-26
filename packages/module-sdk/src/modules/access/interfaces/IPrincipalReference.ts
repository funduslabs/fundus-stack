/** A user, team or service account by its resource type and id. */
export interface IPrincipalReference {
  /** The resource type of the principal. */
  readonly type: "users" | "teams" | "service-accounts";
  /** The id of the principal. */
  readonly id: string;
}
