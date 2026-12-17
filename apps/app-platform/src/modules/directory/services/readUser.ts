import { FundusError } from "@fundusstack/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { readDocument } from "../../../services/readDocument.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";
import { USERS_API_PATH } from "../constants/USERS_API_PATH.ts";
import { USER_ID_PATTERN } from "../constants/USER_ID_PATTERN.ts";

/**
 * One user by id with its `ETag`; an id of another form or an answer for
 * another id is not found.
 *
 * @param fetch The platform API with the session of the page.
 * @param userId The id from the address.
 * @param signal Aborts the read.
 * @returns The user and its `ETag`.
 */
export async function readUser(
  fetch: PlatformFetch,
  userId: string,
  signal: AbortSignal,
): Promise<IReadDocument<IUserAttributes>> {
  if (!USER_ID_PATTERN.test(userId)) throw new FundusError("not_found", "No such user.");
  const user = await readDocument<IUserAttributes>(fetch, `${USERS_API_PATH}/${userId}`, signal);
  if (user.data.id !== userId) throw new FundusError("not_found", "No such user.");
  return user;
}
