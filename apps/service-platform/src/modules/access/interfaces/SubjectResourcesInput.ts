import type { ISubjectReference } from "@fundusstack/authz";
import type { AuthorizedResourcesInput } from "./AuthorizedResourcesInput.ts";

/**
 * The resources of one subject to list.
 */
export interface SubjectResourcesInput extends AuthorizedResourcesInput {
  /** Whom the list is about, `undefined` for a caller without a subject. */
  readonly subject: ISubjectReference | undefined;
}
