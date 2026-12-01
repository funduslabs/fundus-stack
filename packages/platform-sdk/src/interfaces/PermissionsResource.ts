import type { Assignee } from "./Assignee.ts";
import type { ListInput } from "./ListInput.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { PageCursor } from "./PageCursor.ts";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { Permission } from "./Permission.ts";
import type { PermissionFilter } from "./PermissionFilter.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { RequestOptions } from "./RequestOptions.ts";

/** The permissions of the platform and the licensed products, `/organization/permissions`. */
export interface PermissionsResource extends ListOperations<ListInput<PermissionFilter>, Permission> {
  /** `GET /organization/permissions/{id}`, e.g. `mcp_gateway.use`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<Permission>;
  /** `GET /organization/permissions/{id}/relationships/assignees`: everyone holding it directly. */
  readonly assignees: (id: string, input?: PageSizeInput) => AsyncIterable<Assignee>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<PlatformPage<Assignee>>;
}
