import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ListOperations, RequestOptions, SortedListInput } from "@fundusstack/api-client";
import type { Application } from "./Application.ts";
import type { ApplicationFilter } from "./ApplicationFilter.ts";

/**
 * The OAuth applications (MCP clients) of the organisation,
 * `/organization/applications`. Reading them needs
 * `platform.manage_applications`.
 */
export interface ApplicationsResource extends ListOperations<
  SortedListInput<ApplicationFilter>,
  Application
> {
  /** `GET /organization/applications/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<Application, ApiError>>;
}
