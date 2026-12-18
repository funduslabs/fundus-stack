import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type {
  IListOperations,
  IPageCursor,
  IRequestSettings,
  ISortedListSelection,
} from "@fundusstack/api-client";
import type { Assignee } from "./Assignee.ts";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { Role } from "./Role.ts";
import type { RoleFilter } from "./RoleFilter.ts";

/** The roles of the organisation, `/organization/roles`. */
export interface RolesResource extends IListOperations<ISortedListSelection<RoleFilter>, Role> {
  /** `GET /organization/roles/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<Role, IApiError>>;
  /** `GET /organization/roles/{id}/relationships/assignees`: everyone it is assigned to directly. */
  readonly assignees: (id: string, input?: PageSizeInput) => AsyncIterable<IResult<Assignee, IApiError>>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: PageSizeInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<PlatformPage<Assignee>, IApiError>>;
}
