/** `filter[…]` of `applications.list`. */
export interface ApplicationFilter {
  /** Statuses; `blocked` applications cannot get tokens. */
  readonly status?: readonly ("active" | "blocked")[];
  /** At least two characters; matches the client name. */
  readonly search?: string;
}
