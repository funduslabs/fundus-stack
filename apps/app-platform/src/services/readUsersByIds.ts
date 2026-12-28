import type { IPlatformClient, IUser } from "@fundusstack/platform-sdk";
import { valueOrThrow } from "@fundusstack/platform-sdk/react";
import { IDS_PER_REQUEST } from "../constants/IDS_PER_REQUEST.ts";
import { chunksOf } from "./chunksOf.ts";

/**
 * The users with the given ids (`filter[id]`), chunk by chunk; for a
 * `queryFn`, it throws the `FundusError` of a failed page. Users the
 * viewer may not see, or that are gone, are missing.
 *
 * @param client The client of the platform API.
 * @param ids The ids.
 * @returns The users.
 */
export async function readUsersByIds(
  client: IPlatformClient,
  ids: readonly string[],
): Promise<readonly IUser[]> {
  const users: IUser[] = [];
  for (const chunk of chunksOf(ids)) {
    const page = await client.users
      .page({ filter: { id: chunk }, pageSize: IDS_PER_REQUEST })
      .then(valueOrThrow);
    users.push(...page.items);
  }
  return users;
}
