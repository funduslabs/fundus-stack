import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ListOperations, PageCursor, RequestOptions, SortedListInput } from "@fundusstack/api-client";
import type { PageSizeInput } from "./PageSizeInput.ts";
import type { PlatformPage } from "./PlatformPage.ts";
import type { Team } from "./Team.ts";
import type { TeamFilter } from "./TeamFilter.ts";
import type { TeamMember } from "./TeamMember.ts";

/** The teams of the organisation, `/organization/teams` (`platform.view_directory`). */
export interface TeamsResource extends ListOperations<SortedListInput<TeamFilter>, Team> {
  /** `GET /organization/teams/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<Team, ApiError>>;
  /** `GET /organization/teams/{id}/relationships/members`: every direct member. */
  readonly members: (id: string, input?: PageSizeInput) => AsyncIterable<IResult<TeamMember, ApiError>>;
  /** One page of the direct members. */
  readonly membersPage: (
    id: string,
    input?: PageSizeInput & PageCursor & RequestOptions,
  ) => Promise<IResult<PlatformPage<TeamMember>, ApiError>>;
}
