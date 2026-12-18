import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListOperations, IRequestSettings, ISortedListSelection } from "@fundusstack/api-client";
import type { IUser } from "./IUser.ts";
import type { IUserFilter } from "./IUserFilter.ts";

/** The users of the organisation, `/organization/users` (`platform.view_directory`). */
export interface IUsersResource extends IListOperations<ISortedListSelection<IUserFilter>, IUser> {
  /** `GET /organization/users/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<IUser, IApiError>>;
}
