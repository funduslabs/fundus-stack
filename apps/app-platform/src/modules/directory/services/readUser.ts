import { err, FundusError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IReadDocument } from "../../../interfaces/IReadDocument.ts";
import { readDocument } from "../../../services/readDocument.ts";
import { USER_ID_PATTERN } from "../constants/USER_ID_PATTERN.ts";
import type { IUserAttributes } from "../interfaces/IUserAttributes.ts";
import { userApiPathOf } from "./userApiPathOf.ts";

/**
 * One user by id with its `ETag`; an id of another form is not asked for,
 * and an answer for another id counts as not found.
 *
 * @param fetch The platform API with the session of the page.
 * @param userId The id from the address.
 * @param signal Aborts the read.
 * @returns The user and its `ETag`, or `not_found`; a refusal of the platform rejects.
 */
export async function readUser(
  fetch: PlatformFetch,
  userId: string,
  signal: AbortSignal,
): Promise<IResult<IReadDocument<IUserAttributes>, FundusError>> {
  if (!USER_ID_PATTERN.test(userId)) return err(new FundusError("not_found", "No such user."));
  const user = await readDocument<IUserAttributes>(fetch, userApiPathOf(userId), signal);
  return user.data.id === userId ? ok(user) : err(new FundusError("not_found", "No such user."));
}
