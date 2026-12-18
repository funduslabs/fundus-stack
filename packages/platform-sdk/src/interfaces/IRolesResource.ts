import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type {
  IListOperations,
  IPageCursor,
  IRequestSettings,
  ISortedListSelection,
} from "@fundusstack/api-client";
import type { IAssignee } from "./IAssignee.ts";
import type { IPageSize } from "./IPageSize.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";
import type { IRole } from "./IRole.ts";
import type { IRoleFilter } from "./IRoleFilter.ts";

/** The roles of the organisation, `/organization/roles`. */
export interface IRolesResource extends IListOperations<ISortedListSelection<IRoleFilter>, IRole> {
  /** `GET /organization/roles/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IRole, IApiError>>;
  /** `GET /organization/roles/{id}/relationships/assignees`: everyone it is assigned to directly. */
  readonly assignees: (id: string, input?: IPageSize) => AsyncIterable<IResult<IAssignee, IApiError>>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<IAssignee>, IApiError>>;
}
