import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IApplication } from "./IApplication.ts";
import type { IApplicationFilter } from "./IApplicationFilter.ts";

/**
 * The OAuth applications (MCP clients) of the organisation,
 * `/organization/applications`. Reading them needs
 * `platform.manage_applications`.
 */
export interface IApplicationsResource extends IListOperations<
  ISortedListSelection<IApplicationFilter>,
  IApplication
> {
  /** `GET /organization/applications/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IApplication, IApiError>>;
}
