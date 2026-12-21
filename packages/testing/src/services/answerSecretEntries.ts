import type { IFakeEntryPage } from "../interfaces/IFakeEntryPage.ts";
import type { IFakeSecretEntry } from "../interfaces/IFakeSecretEntry.ts";
import type { IFakeStoredSecret } from "../interfaces/IFakeStoredSecret.ts";
import type { ISecretSourceAnswer } from "../interfaces/ISecretSourceAnswer.ts";
import { isSourcePath } from "./isSourcePath.ts";
import { sourceErrorOf } from "./sourceErrorOf.ts";

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

/**
 * The answer to `GET /secret-entries` of the fake secret source: the folders,
 * then the secrets, one level below `filter[path]`, each sorted by name, with
 * cursor pagination. A path below which nothing lies is `404`, but for `/`.
 *
 * @param query - The query of the request.
 * @param secrets - The secrets of the tenant by full path.
 * @returns The page, or `400` or `404` with an error document.
 */
export function answerSecretEntries(
  query: URLSearchParams,
  secrets: ReadonlyMap<string, IFakeStoredSecret>,
): ISecretSourceAnswer {
  const path = query.get("filter[path]");
  if (!isSourcePath(path)) {
    return sourceErrorOf({
      status: 400,
      code: "invalid_secret_path",
      detail: "filter[path] must be a path.",
      source: { parameter: "filter[path]" },
    });
  }
  const prefix = path === "/" ? "/" : `${path}/`;
  const entries = entriesBelow(prefix, secrets);
  if (path !== "/" && entries.length === 0) {
    return sourceErrorOf({
      status: 404,
      code: "secret_not_found",
      detail: "There is no folder at this path.",
    });
  }
  const page = pageOf(query, entries);
  if (typeof page === "string") {
    return sourceErrorOf({
      status: 400,
      code: "invalid_params",
      detail: `${page} is malformed.`,
      source: { parameter: page },
    });
  }
  return {
    status: 200,
    body: {
      data: page.entries.map((entry) => resourceOf(prefix, entry)),
      links: { next: nextOf(path, page) },
    },
  };
}

/** The link to the page after this one; `null` on the last page. */
function nextOf(path: string, page: IFakeEntryPage): string | null {
  const last = page.entries.at(-1);
  if (!page.hasNext || last === undefined) return null;
  const query = { "filter[path]": path, "page[size]": String(page.size), "page[after]": cursorOf(last) };
  return `/secret-entries?${new URLSearchParams(query).toString()}`;
}

/** The page `page[size]` and `page[after]` ask for, or the parameter that is malformed. */
function pageOf(query: URLSearchParams, entries: readonly IFakeSecretEntry[]): IFakeEntryPage | string {
  const size = Number(query.get("page[size]") ?? DEFAULT_PAGE_SIZE);
  if (!Number.isInteger(size) || size < 1 || size > MAX_PAGE_SIZE) return "page[size]";
  const after = query.get("page[after]");
  const start = after === null ? 0 : entries.findIndex((entry) => cursorOf(entry) === after) + 1;
  if (start === 0 && after !== null) return "page[after]";
  return { entries: entries.slice(start, start + size), size, hasNext: start + size < entries.length };
}

/** The resource of an entry. */
function resourceOf(prefix: string, entry: IFakeSecretEntry): unknown {
  const { name, secret } = entry;
  return {
    type: "secret-entries",
    id: `${prefix}${name}`,
    attributes:
      secret === undefined
        ? { kind: "folder", name }
        : { kind: "secret", name, version: secret.version, updatedAt: secret.updatedAt.toISOString() },
    meta: { page: { cursor: cursorOf(entry) } },
  };
}

/** The folders, then the secrets, directly below a prefix, each sorted by name. */
function entriesBelow(
  prefix: string,
  secrets: ReadonlyMap<string, IFakeStoredSecret>,
): readonly IFakeSecretEntry[] {
  const folders = new Set<string>();
  const found: IFakeSecretEntry[] = [];
  for (const [key, secret] of secrets) {
    if (!key.startsWith(prefix)) continue;
    const rest = key.slice(prefix.length);
    const slash = rest.indexOf("/");
    if (slash === -1) found.push({ name: rest, secret });
    else folders.add(rest.slice(0, slash));
  }
  return [...[...folders].map((name) => ({ name })).toSorted(byName), ...found.toSorted(byName)];
}

/** Orders entries by name. */
function byName(a: IFakeSecretEntry, b: IFakeSecretEntry): number {
  return a.name.localeCompare(b.name);
}

/** The opaque cursor of an entry. */
function cursorOf(entry: IFakeSecretEntry): string {
  return Buffer.from(`${entry.secret === undefined ? "folder" : "secret"}:${entry.name}`).toString(
    "base64url",
  );
}
