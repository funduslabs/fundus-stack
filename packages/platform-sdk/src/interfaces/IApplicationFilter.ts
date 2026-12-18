/** `filter[…]` of `applications.list`. */
export interface IApplicationFilter {
  /** Statuses; `blocked` applications cannot get tokens. */
  readonly status?: readonly ("active" | "blocked")[];
  /** At least two characters; matches the client name. */
  readonly search?: string;
}
