import { FundusError } from "@fundusstack/core";
import { decodeCursor } from "./decodeCursor.ts";
import type { CursorPage } from "./interfaces/CursorPage.ts";
import type { PageQuery } from "./interfaces/PageQuery.ts";

const DEFAULT_PAGE_SIZE = 50;

/**
 * Reads the cursor pagination parameters of a validated list query.
 * `page[after]` and `page[before]` together are a `400`.
 */
export function parsePageParameters(query: PageQuery): CursorPage {
  const after = query["page[after]"];
  const before = query["page[before]"];
  if (after !== undefined && before !== undefined) {
    throw new FundusError("invalid_request", "Use either page[after] or page[before], not both.", {
      status: 400,
      details: { source: { parameter: "page[before]" } },
    });
  }
  return {
    size: query["page[size]"] ?? DEFAULT_PAGE_SIZE,
    ...(after === undefined ? {} : { after: decodeCursor(after, "page[after]") }),
    ...(before === undefined ? {} : { before: decodeCursor(before, "page[before]") }),
  };
}
