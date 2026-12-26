import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import type { IReadResourcePageArgs } from "../interfaces/IReadResourcePageArgs.ts";
import type { IResourcePage } from "../interfaces/IResourcePage.ts";
import { answerOf } from "./answerOf.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { nextCursor } from "./nextCursor.ts";
import { toServiceError } from "../errors/toServiceError.ts";

/**
 * One page of a list: each item of `data` read with `toItem`, and the
 * `page[after]` cursor of `links.next`.
 *
 * @param service - The name of the service.
 * @param args - Sends the request, names the operation and reads one item.
 * @returns The page, or the error of the answer or of its first unreadable item.
 */
export async function readResourcePage<TItem>(
  service: string,
  args: IReadResourcePageArgs<TItem>,
): Promise<IResult<IResourcePage<TItem>, IApiError>> {
  const answer = await answerOf(service, args.request());
  if (!answer.isOk) return answer;
  const { data, error, response } = answer.value;
  if (!response.ok) return err(toServiceError(service, response, error));
  const page = pageOf(data);
  if (page === undefined) return err(malformedAnswer(service, args.operation));
  const after = nextCursor(service, page.next, args.operation);
  if (!after.isOk) return after;
  const items: TItem[] = [];
  for (const value of page.data) {
    const item = args.toItem(value);
    if (!item.isOk) return item;
    items.push(item.value);
  }
  return ok({ items, after: after.value });
}

/** `data` and `links.next` of a page document; `undefined` for a malformed one. */
function pageOf(
  document: unknown,
): { readonly data: readonly unknown[]; readonly next: string | null | undefined } | undefined {
  if (typeof document !== "object" || document === null || !("data" in document)) return undefined;
  const { data } = document;
  if (!Array.isArray(data)) return undefined;
  const links = nextLinkOf("links" in document ? document.links : undefined);
  return links === undefined ? undefined : { data, next: links.next };
}

/** `next` of the `links` of a page document; `undefined` for malformed links. */
function nextLinkOf(links: unknown): { readonly next: string | null | undefined } | undefined {
  if (links === undefined) return { next: undefined };
  if (typeof links !== "object" || links === null || Array.isArray(links)) return undefined;
  const next = "next" in links ? links.next : undefined;
  return next === undefined || next === null || typeof next === "string" ? { next } : undefined;
}
