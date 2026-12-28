import type { PlatformFetch } from "@fundusstack/module-sdk";
import type { IJsonApiAnswer } from "../interfaces/IJsonApiAnswer.ts";
import type { ILinkage } from "../interfaces/ILinkage.ts";
import type { ILinkagePage } from "../interfaces/ILinkagePage.ts";
import { sendJsonApi } from "./sendJsonApi.ts";

/**
 * The whole linkage of a relationship (`…/relationships/roles`, `…/permissions`), read page by page.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the relationship below `/api/platform/v1/organization`.
 * @returns The linkage of every page.
 */
export async function readLinkage(fetch: PlatformFetch, path: string): Promise<readonly ILinkage[]> {
  const linkage: ILinkage[] = [];
  const read = new Set<string>();
  let next: string | null | undefined = path;
  // A link read before ends the loop, so a wrong `next` cannot repeat it forever.
  while (typeof next === "string" && !read.has(next)) {
    read.add(next);
    const answer: IJsonApiAnswer<ILinkagePage> = await sendJsonApi(fetch, { method: "GET", path: next });
    linkage.push(...(answer.document?.data ?? []));
    next = answer.document?.links?.next;
  }
  return linkage;
}
