import type { IPlatformClient } from "@fundusstack/platform-sdk";
import { valueOrThrow } from "@fundusstack/platform-sdk/react";

/** How many users one request reads. */
const PAGE_SIZE = 100;

/**
 * Whether an active user is a break-glass account; the users are read page
 * by page and the reading stops at the first one.
 *
 * @param client The platform client.
 * @returns `true` if one exists.
 * @throws The error of a page that could not be read.
 */
export async function hasBreakGlassUser(client: IPlatformClient): Promise<boolean> {
  for await (const user of client.users.list({ filter: { status: ["active"] }, pageSize: PAGE_SIZE })) {
    if (valueOrThrow(user).isBreakGlass === true) return true;
  }
  return false;
}
