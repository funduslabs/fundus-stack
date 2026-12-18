import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListSelection, IListOperations, IPageCursor, IRequestSettings } from "@fundusstack/api-client";
import type { Assignee } from "./Assignee.ts";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { Permission } from "./Permission.ts";
import type { PermissionFilter } from "./PermissionFilter.ts";
import type { PlatformPage } from "./PlatformPage.ts";

/** The permissions of the platform and every installed product, `/organization/permissions`. */
export interface PermissionsResource extends IListOperations<IListSelection<PermissionFilter>, Permission> {
  /** `GET /organization/permissions/{id}`, e.g. `mcp-gateway.use`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<Permission, IApiError>>;
  /** `GET /organization/permissions/{id}/relationships/assignees`: everyone holding it directly. */
  readonly assignees: (id: string, input?: PageSizeInput) => AsyncIterable<IResult<Assignee, IApiError>>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: PageSizeInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<PlatformPage<Assignee>, IApiError>>;
}
