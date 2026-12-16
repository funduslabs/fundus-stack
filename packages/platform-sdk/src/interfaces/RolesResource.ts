import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ListOperations, PageCursor, RequestOptions, SortedListInput } from "@fundusstack/api-client";
import type { Assignee } from "./Assignee.ts";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { Role } from "./Role.ts";
import type { RoleFilter } from "./RoleFilter.ts";

/** The roles of the organisation, `/organization/roles`. */
export interface RolesResource extends ListOperations<SortedListInput<RoleFilter>, Role> {
  /** `GET /organization/roles/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<Role, ApiError>>;
  /** `GET /organization/roles/{id}/relationships/assignees`: everyone it is assigned to directly. */
  readonly assignees: (id: string, input?: PageSizeInput) => AsyncIterable<IResult<Assignee, ApiError>>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<IResult<PlatformPage<Assignee>, ApiError>>;
}
