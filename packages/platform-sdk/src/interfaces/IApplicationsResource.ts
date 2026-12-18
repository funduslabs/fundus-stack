import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListOperations, IRequestSettings, ISortedListSelection } from "@fundusstack/api-client";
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
