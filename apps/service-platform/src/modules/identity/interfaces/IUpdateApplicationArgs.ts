import type { IApplicationsUpdateDocument } from "./IApplicationsUpdateDocument.ts";

/**
 * A `PATCH /organization/applications/{id}` request.
 */
export interface IUpdateApplicationArgs {
  /** Id in the path. */
  readonly applicationId: string;
  /** The validated document. */
  readonly document: IApplicationsUpdateDocument;
  /** `If-Match`. */
  readonly ifMatch: string;
}
