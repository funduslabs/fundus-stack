import type { Assignee } from "./Assignee.ts";
import type { ListOperations } from "./ListOperations.ts";
import type { PageCursor } from "./PageCursor.ts";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { RequestOptions } from "./RequestOptions.ts";
import type { Role } from "./Role.ts";
import type { RoleFilter } from "./RoleFilter.ts";
import type { SortedListInput } from "./SortedListInput.ts";

/** The roles of the organisation, `/organization/roles`. */
export interface RolesResource extends ListOperations<SortedListInput<RoleFilter>, Role> {
  /** `GET /organization/roles/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<Role>;
  /** `GET /organization/roles/{id}/relationships/assignees`: everyone it is assigned to directly. */
  readonly assignees: (id: string, input?: PageSizeInput) => AsyncIterable<Assignee>;
  /** One page of the direct assignees. */
  readonly assigneesPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<PlatformPage<Assignee>>;
}
