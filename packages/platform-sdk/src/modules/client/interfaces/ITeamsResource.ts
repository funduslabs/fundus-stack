import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IPageCursor } from "../../api/interfaces/IPageCursor.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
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
