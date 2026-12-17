import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IReadCollection } from "../interfaces/IReadCollection.ts";
import type { IResourceObject } from "../interfaces/IResourceObject.ts";
import { nextPathOf } from "./nextPathOf.ts";

/**
 * `GET` of a collection page; `next` is the path of the next page, if any.
 * Errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the page.
 * @param signal Aborts the read.
 * @returns The page and the path of the next one.
 */
export async function readCollection<TAttributes>(
  fetch: PlatformFetch,
  path: string,
  signal?: AbortSignal,
): Promise<IReadCollection<TAttributes>> {
  const response = await fetch(path, { headers: { accept: JSON_API }, ...(signal ? { signal } : {}) });
  const body: { data: IResourceObject<TAttributes>[]; links?: { next?: string | null } } =
    await response.json();
  const next = body.links?.next ?? undefined;
  return { data: body.data, next: next === undefined ? undefined : nextPathOf(path, next) };
}
