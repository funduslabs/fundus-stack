/**
 * An admin setting the status of an application.
 */
export interface ApplicationStatusInput {
  /** Alias of the admin. */
  readonly principal: string;
  /** Alias of the application. */
  readonly application: string;
  /** Alias of the tenant. */
  readonly tenant: string;
  /** `active` or `blocked`. */
  readonly status: string;
}
