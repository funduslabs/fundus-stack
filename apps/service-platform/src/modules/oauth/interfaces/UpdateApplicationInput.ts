import type { ApplicationsUpdateDocument } from "../../../generated/interfaces/ApplicationsUpdateDocument.ts";

/**
 * A `PATCH /organization/applications/{id}` request.
 */
export interface UpdateApplicationInput {
  /** Id in the path. */
  readonly applicationId: string;
  /** The validated document. */
  readonly document: ApplicationsUpdateDocument;
  /** `If-Match`. */
  readonly ifMatch: string;
}
