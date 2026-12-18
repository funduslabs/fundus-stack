import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type {
  IListOperations,
  IPageCursor,
  IRequestSettings,
  ISortedListSelection,
} from "@fundusstack/api-client";
import type { IPageSize } from "./IPageSize.ts";
import type { IPlatformPage } from "./IPlatformPage.ts";
import type { ITeam } from "./ITeam.ts";
import type { ITeamFilter } from "./ITeamFilter.ts";
import type { ITeamMember } from "./ITeamMember.ts";

/** The teams of the organisation, `/organization/teams` (`platform.view_directory`). */
export interface ITeamsResource extends IListOperations<ISortedListSelection<ITeamFilter>, ITeam> {
  /** `GET /organization/teams/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<ITeam, IApiError>>;
  /** `GET /organization/teams/{id}/relationships/members`: every direct member. */
  readonly members: (id: string, input?: IPageSize) => AsyncIterable<IResult<ITeamMember, IApiError>>;
  /** One page of the direct members. */
  readonly membersPage: (
    id: string,
    input?: IPageSize & IPageCursor & IRequestSettings,
  ) => Promise<IResult<IPlatformPage<ITeamMember>, IApiError>>;
}
