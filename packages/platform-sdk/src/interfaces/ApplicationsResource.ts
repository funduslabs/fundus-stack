import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListOperations, IRequestSettings, ISortedListSelection } from "@fundusstack/api-client";
import type { Application } from "./Application.ts";
import type { ApplicationFilter } from "./ApplicationFilter.ts";

/**
 * The OAuth applications (MCP clients) of the organisation,
 * `/organization/applications`. Reading them needs
 * `platform.manage_applications`.
 */
export interface ApplicationsResource extends IListOperations<
  ISortedListSelection<ApplicationFilter>,
  Application
> {
  /** `GET /organization/applications/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<Application, IApiError>>;
}
