import type { IApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { IListOperations, IRequestSettings, ISortedListSelection } from "@fundusstack/api-client";
import type { User } from "./User.ts";
import type { UserFilter } from "./UserFilter.ts";

/** The users of the organisation, `/organization/users` (`platform.view_directory`). */
export interface UsersResource extends IListOperations<ISortedListSelection<UserFilter>, User> {
  /** `GET /organization/users/{id}`. */
  readonly get: (id: string, options?: IRequestSettings) => Promise<IResult<User, IApiError>>;
}
