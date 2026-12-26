import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { IUser } from "./IUser.ts";
import type { IUserFilter } from "./IUserFilter.ts";

/** The users of the organisation, `/organization/users` (`platform.view_directory`). */
export interface IUsersResource extends IListOperations<ISortedListSelection<IUserFilter>, IUser> {
  /** `GET /organization/users/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IUser, IApiError>>;
}
