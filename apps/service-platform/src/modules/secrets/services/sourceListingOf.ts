import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ISourceListing } from "../interfaces/ISourceListing.ts";
import { findSourceFolders } from "../repositories/findSourceFolders.ts";
import { pathChainOf } from "./pathChainOf.ts";
import { sourcePlaceOf } from "./sourcePlaceOf.ts";

/**
 * Whether `filter[path]` names a folder of a source, which answers for one
 * path at a time.
 *
 * @param context - The context of the request.
 * @param tenantId - The tenant.
 * @param paths - The paths of the filter.
 * @returns The place in the source, none for the internal store, or `400` for several paths with one of a source.
 */
export async function sourceListingOf(
  context: IRequestContext,
  tenantId: string,
  paths: readonly string[],
): Promise<IResult<ISourceListing, IRequestError>> {
  const chain = [...new Set(paths.flatMap((path) => pathChainOf(path)))];
  if (chain.length === 0) return ok({});
  const [found] = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findSourceFolders(transaction, chain),
  });
  const [path] = paths;
  if (found === undefined || path === undefined) return ok({});
  if (paths.length === 1) return ok({ place: sourcePlaceOf(found, path) });
  return err({
    code: "invalid_request",
    detail: "A folder of a secret source is listed alone: name one path.",
    source: { parameter: "filter[path]" },
  });
}
