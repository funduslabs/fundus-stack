import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListSelection } from "../../api/interfaces/IListSelection.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { IAssignee } from "./IAssignee.ts";
import type { IPageSize } from "./IPageSize.ts";
import type { IPermission } from "./IPermission.ts";
import type { IPermissionFilter } from "./IPermissionFilter.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";

/** The permissions of the platform and every installed product, `/organization/permissions`. */
export interface IPermissionsResource extends IListOperations<
  IListSelection<IPermissionFilter>,
  IPermission
> {
  /** `GET /organization/permissions/{id}`, e.g. `mcp-gateway.use`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IPermission, IApiError>>;
  /** `GET /organization/permissions/{id}/relationships/assignees`: everyone holding it directly. */
  readonly assignees: (id: string, input?: IPageSize) => AsyncIterable<IResult<IAssignee, IApiError>>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<IAssignee>, IApiError>>;
}
