/**
 * What `DELETE /organization/users/{id}` asks for.
 */
export interface DeleteUserInput {
  /** Id of the user, `usr_…`. */
  readonly userId: string;
  /** `If-Match` as sent. */
  readonly ifMatch: string;
}
