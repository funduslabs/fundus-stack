import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOperationResult, IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IBrowseSourceArgs } from "../interfaces/IBrowseSourceArgs.ts";
import { openSource } from "./openSource.ts";
import { pageResultOf } from "./pageResultOf.ts";
import { readSourcePage } from "./readSourcePage.ts";
import { sourceListPageOf } from "./sourceListPageOf.ts";

/**
 * One page of what is directly at a place of a source, as it answers now.
 *
 * @param context - The context of the request.
 * @param input - The tenant, the place, the query and how an entry is shown.
 * @returns A page of `secret-entries`, or why the source gives none.
 */
export async function browseSource(
  context: IRequestContext,
  input: IBrowseSourceArgs,
): Promise<IResult<IOperationResult, IRequestError>> {
  const { tenant, place, query, toResource } = input;
  const asked = { tenant, place, size: query["page[size]"], after: query["page[after]"] };
  const opened = await openSource(asked);
  if (!opened.isOk) return opened;
  const read = await readSourcePage(asked);
  if (!read.isOk) return read;
  return ok(pageResultOf(context, { query, page: sourceListPageOf(read.value), toResource }));
}
