import { describe, expect, it } from "vitest";
import { err, ok } from "@fundusstack/platform-sdk/core";
import {
  checkDocumentId,
  computeEtag,
  createResourceDocument,
  createResourceResult,
  filterListRows,
  type IListPage,
  type IListRowsRequest,
  type IReadListPageArgs,
  type IRequestError,
  pageRowsInMemory,
  parseFieldsets,
  parseFilters,
  parseInclude,
  readListPage,
  splitList,
} from "@fundusstack/server-sdk/http";

/** A row of the lists under test. */
interface Row {
  readonly id: string;
  readonly name: string;
}

const ROWS: readonly Row[] = [
  { id: "a", name: "delta" },
  { id: "b", name: "alpha" },
  { id: "c", name: "charlie" },
  { id: "d", name: "bravo" },
  { id: "e", name: "echo" },
];

/** The value of a sort field of a row. */
const valueOf = (row: Row, field: string): string => (field === "name" ? row.name : row.id);

/** Reads the rows of `ROWS` a request asks for. */
const readRowsInMemory = async (request: IListRowsRequest) =>
  pageRowsInMemory({ rows: ROWS, request, valueOf });

/** Reads one page of `ROWS` by name, two rows at a time, with the rows of `readRows`. */
function readPage(
  query: Record<string, string | undefined>,
  readRows: IReadListPageArgs<Row>["readRows"] = readRowsInMemory,
) {
  return readListPage<Row>({
    query: { ...query, "page[size]": 2 },
    sortable: ["name"],
    defaultSort: [{ field: "name", direction: "ascending" }],
    timestampFields: [],
    readRows,
    valueOf,
  });
}

/** One page of the rows; fails the test when the page cannot be read. */
async function pageOf(query: Record<string, string | undefined>) {
  const page = await readPage(query);
  if (!page.isOk) throw new Error(page.error.detail);
  return page.value;
}

describe("resource documents", () => {
  const resource = {
    type: "teams",
    id: "tem_1",
    attributes: { name: "Ops", description: "Operations" },
    relationships: { members: { links: { related: "/teams/tem_1/members" } } },
  };

  it("leaves empty included and meta out", () => {
    expect(createResourceDocument({ resource, included: [] })).toEqual({ data: resource });
    expect(createResourceDocument({ resource, meta: { total: 1 } })).toEqual({
      data: resource,
      meta: { total: 1 },
    });
  });

  it("applies the fieldsets but tags the whole resource", () => {
    const included = [{ type: "users", id: "usr_1" }];
    const result = createResourceResult({
      status: 200,
      resource,
      fieldsets: { teams: ["name", "members"] },
      includedRelationships: { members: { data: [{ type: "users", id: "usr_1" }] } },
      included,
    });
    expect(result).toEqual({
      status: 200,
      document: {
        data: {
          type: "teams",
          id: "tem_1",
          attributes: { name: "Ops" },
          relationships: { members: { data: [{ type: "users", id: "usr_1" }] } },
        },
        included,
      },
      headers: { etag: computeEtag(resource) },
    });
  });

  it("refuses an update document for another resource", () => {
    expect(checkDocumentId({ documentId: "tem_1", resourceId: "tem_1" })).toEqual({
      isOk: true,
      value: undefined,
    });
    expect(checkDocumentId({ documentId: "tem_2", resourceId: "tem_1" })).toMatchObject({
      isOk: false,
      error: { code: "validation_failed", source: { pointer: "/data/id" } },
    });
  });
});

describe("query parameters", () => {
  it("splits lists into trimmed, non-empty parts", () => {
    expect(splitList(" a, b,,c ")).toEqual(["a", "b", "c"]);
    expect(splitList("")).toEqual([]);
  });

  it("reads filters and fieldsets by their brackets", () => {
    const query = {
      "filter[status]": "active,invited",
      "fields[teams]": "name",
      sort: "name",
      "page[size]": 2,
    };
    expect(parseFilters(query)).toEqual({ status: ["active", "invited"] });
    expect(parseFieldsets(query)).toEqual({ teams: ["name"] });
  });

  it("allows only declared relationships in include", () => {
    expect(parseInclude({ value: undefined, allowed: ["members"] })).toEqual({ isOk: true, value: [] });
    expect(parseInclude({ value: "members", allowed: ["members", "roles"] })).toEqual({
      isOk: true,
      value: ["members"],
    });
    expect(parseInclude({ value: "members.roles", allowed: ["members"] })).toMatchObject({
      isOk: false,
      error: { code: "invalid_request", source: { parameter: "include" } },
    });
  });
});

describe("keyset pages", () => {
  it("pages forward and back through rows in memory", async () => {
    const first = await pageOf({});
    expect(first.rows.map((row) => row.name)).toEqual(["alpha", "bravo"]);
    expect(first.previousCursor).toBeUndefined();

    const second = await pageOf({ "page[after]": first.nextCursor });
    expect(second.rows.map((row) => row.name)).toEqual(["charlie", "delta"]);

    const back = await pageOf({ "page[before]": second.previousCursor });
    expect(back.rows.map((row) => row.name)).toEqual(["alpha", "bravo"]);
    expect(back.previousCursor).toBeUndefined();

    const last = await pageOf({ "page[after]": second.nextCursor });
    expect(last.rows.map((row) => row.name)).toEqual(["echo"]);
    expect(last.nextCursor).toBeUndefined();
  });

  it("sorts descending on request and refuses an undeclared sort field", async () => {
    const page = await pageOf({ sort: "-name" });
    expect(page.rows.map((row) => row.name)).toEqual(["echo", "delta"]);
    await expect(readPage({ sort: "id" })).resolves.toMatchObject({
      isOk: false,
      error: { code: "invalid_request" },
    });
  });

  it("refuses page[after] and page[before] together", async () => {
    const { nextCursor } = await pageOf({});
    await expect(readPage({ "page[after]": nextCursor, "page[before]": nextCursor })).resolves.toMatchObject({
      isOk: false,
      error: { code: "invalid_request", source: { parameter: "page[before]" } },
    });
  });
});

/** Names of the rows the check of the filtered lists leaves out. */
const LEFT_OUT: readonly string[] = ["alpha", "charlie"];

/** The check of the filtered lists: keeps every row but those of `LEFT_OUT`. */
const isKept = async (rows: readonly Row[]) => ok(rows.map((row) => !LEFT_OUT.includes(row.name)));

/** Every page of the list, following `page[after]`, as the names of each page. */
async function namesOfEveryPage(
  readRows: IReadListPageArgs<Row>["readRows"],
  query: Record<string, string | undefined> = {},
) {
  const pages: string[][] = [];
  let after: string | undefined;
  do {
    const page: IListPage<Row> = await readPage({ ...query, "page[after]": after }, readRows).then((read) => {
      if (!read.isOk) throw new Error(read.error.detail);
      return read.value;
    });
    pages.push(page.rows.map((row) => row.name));
    after = page.nextCursor;
  } while (after !== undefined);
  return pages;
}

/** Reads the rows of `ROWS` the check keeps. */
const readKeptRows = (request: IListRowsRequest) =>
  filterListRows({ request, readRows: readRowsInMemory, isKept, valueOf });

/** Reads the rows of `ROWS` with a check that always fails. */
const readRowsFailing = (request: IListRowsRequest) =>
  filterListRows({
    request,
    readRows: readRowsInMemory,
    isKept: async () => err<IRequestError>({ code: "unavailable", detail: "SpiceDB is down." }),
    valueOf,
  });

describe("readKeptRows keyset pages", () => {
  it("returns the same pages as a list of only the kept rows", async () => {
    const kept = ROWS.filter((row) => !LEFT_OUT.includes(row.name));
    const named = async (request: IListRowsRequest) => pageRowsInMemory({ rows: kept, request, valueOf });
    expect(await namesOfEveryPage(readKeptRows)).toEqual([["bravo", "delta"], ["echo"]]);
    expect(await namesOfEveryPage(readKeptRows)).toEqual(await namesOfEveryPage(named));
    expect(await namesOfEveryPage(readKeptRows, { sort: "-name" })).toEqual(
      await namesOfEveryPage(named, { sort: "-name" }),
    );
  });

  it("pages back over rows the check leaves out", async () => {
    const first = await readPage({}, readKeptRows);
    if (!first.isOk) throw new Error(first.error.detail);
    const second = await readPage({ "page[after]": first.value.nextCursor }, readKeptRows);
    if (!second.isOk) throw new Error(second.error.detail);
    const back = await readPage({ "page[before]": second.value.previousCursor }, readKeptRows);
    expect(back).toMatchObject({ isOk: true, value: { rows: [{ name: "bravo" }, { name: "delta" }] } });
  });

  it("reads larger chunks, up to the most, when the check keeps too few rows", async () => {
    const requests: IListRowsRequest[] = [];
    const rows = await filterListRows({
      request: {
        sort: [
          { field: "name", direction: "ascending" },
          { field: "id", direction: "ascending" },
        ],
        limit: 2,
      },
      readRows: async (request) => {
        requests.push(request);
        return pageRowsInMemory({ rows: ROWS, request, valueOf });
      },
      isKept: async (read) => ok(read.map((row) => row.name === "echo")),
      valueOf,
      maxChunkSize: 3,
    });
    expect(rows).toEqual({ isOk: true, value: [{ id: "e", name: "echo" }] });
    expect(requests.map(({ cursor, limit }) => ({ cursor, limit }))).toEqual([
      { cursor: undefined, limit: 2 },
      { cursor: ["bravo", "d"], limit: 3 },
      { cursor: ["echo", "e"], limit: 3 },
    ]);
  });

  it("fails the page with the error of the check", async () => {
    await expect(readPage({}, readRowsFailing)).resolves.toEqual({
      isOk: false,
      error: { code: "unavailable", detail: "SpiceDB is down." },
    });
  });
});
