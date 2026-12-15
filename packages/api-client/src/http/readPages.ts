import { FundusError } from "@fundusstack/core";
import type { ResourcePage } from "../interfaces/ResourcePage.ts";

/**
 * Iterates over the items of a cursor-paginated list: requests the next
 * page with the cursor of the previous one until there is none. A cursor
 * the service already gave would loop, so it fails as a malformed answer.
 */
export async function* readPages<TItem>(
  service: string,
  readPage: (after: string | undefined) => Promise<ResourcePage<TItem>>,
): AsyncGenerator<TItem> {
  const seen = new Set<string>();
  let after: string | undefined;
  do {
    const page = await readPage(after);
    yield* page.items;
    after = page.after;
    if (after !== undefined && seen.has(after)) {
      throw new FundusError("internal", `The ${service} repeated the cursor ${after}.`, { status: 502 });
    }
    if (after !== undefined) seen.add(after);
  } while (after !== undefined);
}
