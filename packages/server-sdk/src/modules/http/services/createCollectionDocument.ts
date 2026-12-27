import type { ICollectionDocument } from "../interfaces/ICollectionDocument.ts";
import type { ICreateCollectionDocumentArgs } from "../interfaces/ICreateCollectionDocumentArgs.ts";

/**
 * Creates a JSON:API document for a page of a list with the links of the
 * cursor pagination profile: `next` carries `page[after]`, `prev` carries
 * `page[before]`, both `null` at the ends. Links are relative to the host.
 * `meta.page.total` is the total of the profile, when it was counted.
 *
 * @param input - The resources of the page, the path of the list and the cursors of the next and previous page and the total.
 * @returns The collection document.
 */
export function createCollectionDocument(input: ICreateCollectionDocumentArgs): ICollectionDocument {
  return {
    data: input.resources,
    ...(input.included && input.included.length > 0 ? { included: input.included } : {}),
    links: {
      self: relativeLink(input.url),
      next: input.nextCursor === undefined ? null : pageLink(input.url, "page[after]", input.nextCursor),
      prev:
        input.previousCursor === undefined ? null : pageLink(input.url, "page[before]", input.previousCursor),
    },
    ...(input.total === undefined ? {} : { meta: { page: { total: input.total } } }),
  };
}

/** The link of the same list with one cursor parameter set and the other removed. */
function pageLink(url: URL, parameter: "page[after]" | "page[before]", cursor: string): string {
  const link = new URL(url);
  link.searchParams.delete("page[after]");
  link.searchParams.delete("page[before]");
  link.searchParams.set(parameter, cursor);
  return relativeLink(link);
}

/** Path and query of a URL. */
function relativeLink(url: URL): string {
  return `${url.pathname}${url.search}`;
}
