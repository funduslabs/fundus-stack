import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type {
  IListOperations,
  IPageCursor,
  IRequestSettings,
  ISortedListSelection,
} from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { Team } from "./Team.ts";
import type { TeamFilter } from "./TeamFilter.ts";
import type { TeamMember } from "./TeamMember.ts";

/** The teams of the organisation, `/organization/teams` (`platform.view_directory`). */
export interface TeamsResource extends IListOperations<ISortedListSelection<TeamFilter>, Team> {
  /** `GET /organization/teams/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<Team, IApiError>>;
  /** `GET /organization/teams/{id}/relationships/members`: every direct member. */
  readonly members: (id: string, input?: PageSizeInput) => AsyncIterable<IResult<TeamMember, IApiError>>;
  /** One page of the direct members. */
  readonly membersPage: (
    id: string,
    input?: PageSizeInput & IPageCursor & IRequestSettings,
  ) => Promise<IResult<PlatformPage<TeamMember>, IApiError>>;
}
