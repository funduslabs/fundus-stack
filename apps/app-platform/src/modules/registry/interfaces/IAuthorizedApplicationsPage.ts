import type { IAuthorizedApplication } from "./IAuthorizedApplication.ts";

/** A page of `GET /organization/users/{userId}/authorized-applications`. */
export interface IAuthorizedApplicationsPage {
  /** The applications of the page. */
  readonly data: readonly IAuthorizedApplication[];
  /** The link to the next page. */
  readonly links?: {
    /** The next page's path, `null` or absent on the last page. */
    readonly next?: string | null;
  };
}
