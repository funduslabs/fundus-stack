import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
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
