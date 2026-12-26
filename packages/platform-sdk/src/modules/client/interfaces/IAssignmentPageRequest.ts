import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IPageSize } from "./IPageSize.ts";

/** Which page of the roles or permissions given to a service account directly to read. */
export interface IAssignmentPageRequest {
  /** The id of the service account. */
  readonly id: string;
  /** The page size and abort signal, if any. */
  readonly input: (IPageSize & IRequestSettings) | undefined;
  /** The cursor of the page, or `undefined` for the first one. */
  readonly after: string | undefined;
}
