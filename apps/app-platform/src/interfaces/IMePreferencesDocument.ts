/** The parts of `GET /auth/me?fields[users]=locale,theme` the host reads. */
export interface IMePreferencesDocument {
  /** The signed-in user with the language and theme saved on the account. */
  readonly data: { readonly attributes: { readonly locale?: string; readonly theme?: string } };
}
