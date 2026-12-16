import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ListOperations, RequestOptions, SortedListInput } from "@fundusstack/api-client";
import type { User } from "./User.ts";
import type { UserFilter } from "./UserFilter.ts";

/** The users of the organisation, `/organization/users` (`platform.view_directory`). */
export interface UsersResource extends ListOperations<SortedListInput<UserFilter>, User> {
  /** `GET /organization/users/{id}`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<User, ApiError>>;
}
