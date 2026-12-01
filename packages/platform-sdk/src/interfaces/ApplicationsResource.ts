import type { Application } from "./Application.ts";
import type { ApplicationFilter } from "./ApplicationFilter.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { RequestOptions } from "./RequestOptions.ts";
import type { SortedListInput } from "./SortedListInput.ts";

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
  readonly get: (id: string, options?: RequestOptions) => Promise<Application>;
}
