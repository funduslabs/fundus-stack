import type { IRequestSettings } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";

/** Which page of the roles or permissions given to a service account directly to read. */
export interface AssignmentPageRequest {
  /** The id of the service account. */
  readonly id: string;
  /** The page size and abort signal, if any. */
  readonly input: (PageSizeInput & IRequestSettings) | undefined;
  /** The cursor of the page, or `undefined` for the first one. */
  readonly after: string | undefined;
}
