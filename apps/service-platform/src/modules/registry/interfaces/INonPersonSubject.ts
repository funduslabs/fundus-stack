/** One subject a people-only relation no longer accepts. */
export interface INonPersonSubject {
  readonly type: "service_account" | "team";
  /** The relation of the subject, for a team. */
  readonly relation?: "member" | "all_members";
}
