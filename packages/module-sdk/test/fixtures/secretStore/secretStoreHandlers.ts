import type { components } from "@fundusstack/platform-sdk";
import { http, HttpResponse, type RequestHandler } from "msw";

type IRight = components["schemas"]["SecretRight"];

/** A folder of the fake store with the rights the user holds on it. */
interface IFakeFolder {
  readonly path: string;
  readonly rights: readonly IRight[];
  /** The display name of the secret source that backs it. */
  readonly sourceName?: string;
  /** The error with which the platform says that the source gives nothing. */
  readonly refusal?: readonly [status: number, code: string];
}

/** A secret of the fake store; its value is never kept. */
interface IFakeSecret {
  readonly path: string;
  readonly name: string;
}

/** Folders the user has a right on. `/` and `/payments` are missing: rights were given only further down. */
const FOLDERS: readonly IFakeFolder[] = [
  {
    path: "/archive",
    rights: ["list", "use"],
    sourceName: "Old vault",
    refusal: [503, "secret_source_unavailable"],
  },
  {
    path: "/locked",
    rights: ["list", "use"],
    sourceName: "Locked vault",
    refusal: [502, "secret_source_auth_failed"],
  },
  { path: "/mcp", rights: ["list", "write", "use"] },
  { path: "/payments/db", rights: ["list", "write", "use"], sourceName: "Ops vault" },
  { path: "/payments/legacy", rights: ["list"] },
];

const SECRETS: readonly IFakeSecret[] = [
  { path: "/mcp", name: "GITHUB_TOKEN" },
  { path: "/mcp", name: "SLACK_BOT_TOKEN" },
  { path: "/payments/db", name: "DATABASE_PASSWORD" },
  { path: "/payments/db", name: "db-replica" },
  { path: "/payments/db/eu", name: "REPLICA_TOKEN" },
  { path: "/payments/legacy", name: "LEGACY_TOKEN" },
];

/** The folders inside the source of `/payments/db`; no reference can name the second one. */
const SOURCE_FOLDERS = [
  { path: "/payments/db", name: "eu", isBindable: true },
  { path: "/payments/db", name: "team keys", isBindable: false },
] as const;

const API = "*/api/platform/v1";

/** An error answer of the platform. */
function refuse(status: number, code: string, detail: string): Response {
  return HttpResponse.json(
    { errors: [{ status: String(status), code, title: code, detail }] },
    { status, headers: { "content-type": "application/vnd.api+json" } },
  );
}

/** The values of a comma-separated filter, or `undefined` without it. */
function valuesOf(url: URL, filter: string): readonly string[] | undefined {
  return url.searchParams.get(`filter[${filter}]`)?.split(",");
}

/** The id of a folder, made from its path. */
const idOf = (path: string) => `folder${path.replaceAll("/", "-")}`;

/** The folder that holds a path; the levels inside a secret source are not folders of their own. */
const folderAt = (path: string) =>
  FOLDERS.find((folder) => folder.path === path || (folder.sourceName && path.startsWith(`${folder.path}/`)));

/** A folder as the platform answers it. */
function folderResource({ path, sourceName }: IFakeFolder) {
  const attributes = { path, name: path.split("/").at(-1), ...(sourceName && { sourceName }) };
  return { type: "secret-folders", id: idOf(path), attributes };
}

/** A secret as the platform answers it. */
function secretResource({ path, name }: IFakeSecret) {
  const sourceName = folderAt(path)?.sourceName;
  const reference = `secret:/${path}/${name}`;
  const attributes = { path, name, reference, ...(sourceName && { sourceName }) };
  return { type: "secrets", id: `secret${path.replaceAll("/", "-")}-${name}`, attributes };
}

/** The folders on which the user holds the right of `filter[right]`, one per page to exercise the cursor. */
function listFolders({ request }: { readonly request: Request }): Response {
  const url = new URL(request.url);
  const right = url.searchParams.get("filter[right]") ?? "list";
  const paths = valuesOf(url, "path");
  const found = FOLDERS.filter(
    (folder) => folder.rights.some((held) => held === right) && (paths?.includes(folder.path) ?? true),
  );
  const start = Number(url.searchParams.get("page[after]") ?? 0);
  const next = new URL(url);
  next.searchParams.set("page[after]", String(start + 1));
  return HttpResponse.json({
    data: found.slice(start, start + 1).map(folderResource),
    links: start + 1 < found.length ? { next: `${next.pathname}${next.search}` } : {},
  });
}

/** The error answer for a path in a source that gives nothing. */
function refusalAt(path: string): Response | undefined {
  const refusal = folderAt(path)?.refusal;
  return refusal && refuse(refusal[0], refusal[1], "The secret source gives nothing.");
}

/** One level of a source, two entries per page to exercise the cursor; it only goes forward. */
function listEntries(folder: IFakeFolder, url: URL): Response {
  const inner = url.searchParams.get("filter[path]") ?? "/";
  const path = inner === "/" ? folder.path : `${folder.path}${inner}`;
  const secrets = SECRETS.filter((secret) => secret.path === path).map(({ name }) => ({
    kind: "secret",
    name,
    isBindable: /^[A-Z_][A-Z0-9_]*$/u.test(name),
  }));
  const folders = SOURCE_FOLDERS.filter((entry) => entry.path === path).map(({ name, isBindable }) => ({
    kind: "folder",
    name,
    isBindable,
  }));
  const found = [...secrets, ...folders];
  if (found.length === 0) return refuse(404, "secret_not_found", "The source has no such path.");
  const start = Number(url.searchParams.get("page[after]") ?? 0);
  const next = new URL(url);
  next.searchParams.set("page[after]", String(start + 2));
  return HttpResponse.json({
    data: found.slice(start, start + 2).map((attributes) => ({
      type: "secret-entries",
      id: `entry-${attributes.kind}-${attributes.name}`,
      attributes: { ...attributes, path: inner },
    })),
    links: start + 2 < found.length ? { next: `${next.pathname}${next.search}` } : {},
  });
}

/** Whether a secret matches the filters of the request and the user holds the right on its folder. */
function matches(url: URL, { path, name }: IFakeSecret): boolean {
  const right = url.searchParams.get("filter[right]") ?? "list";
  const search = url.searchParams.get("filter[search]")?.toLowerCase() ?? "";
  const folder = folderAt(path);
  // The platform asks a source only for one path; every other list and the search cover the internal store.
  const isListed = folder?.sourceName === undefined || valuesOf(url, "path")?.length === 1;
  return (
    isListed &&
    (folder?.rights ?? []).some((held) => held === right) &&
    (valuesOf(url, "path")?.includes(path) ?? true) &&
    (valuesOf(url, "name")?.includes(name) ?? true) &&
    `${path}/${name}`.toLowerCase().includes(search)
  );
}

/**
 * The secrets API of the platform for one user: they may use `/mcp`,
 * `/payments/db` (backed by the source "Ops vault", so read-only in spite of
 * the right to write), `/archive` (whose source "Old vault" does not answer)
 * and `/locked` (whose source refuses the platform), write to `/mcp` and only list
 * `/payments/legacy`.
 *
 * @returns The handlers, with a store of their own that keeps created secrets.
 */
export function secretStoreHandlers(): readonly RequestHandler[] {
  const secrets = [...SECRETS];
  return [
    http.get(`${API}/secret-folders`, listFolders),
    http.get(`${API}/secret-folders/:id`, ({ params }) => {
      const folder = FOLDERS.find(({ path }) => idOf(path) === params["id"]);
      if (folder === undefined) return refuse(404, "not_found", "There is no such folder.");
      return HttpResponse.json({ data: folderResource(folder), meta: { rights: folder.rights } });
    }),
    http.get(`${API}/secret-folders/:id/secret-entries`, ({ params, request }) => {
      const folder = FOLDERS.find(({ path }) => idOf(path) === params["id"]);
      if (folder?.sourceName === undefined) return refuse(409, "conflict", "No source backs the folder.");
      return refusalAt(folder.path) ?? listEntries(folder, new URL(request.url));
    }),
    http.get(`${API}/secrets`, ({ request }) => {
      const url = new URL(request.url);
      const [refusal] = (valuesOf(url, "path") ?? []).flatMap((path) => refusalAt(path) ?? []);
      if (refusal !== undefined) return refusal;
      if (url.searchParams.get("filter[search]")?.length === 1) {
        return refuse(400, "invalid_request", "The search needs at least 2 characters.");
      }
      return HttpResponse.json({
        data: secrets.filter((secret) => matches(url, secret)).map(secretResource),
      });
    }),
    http.post<{ id: string }, components["schemas"]["SecretsCreateDocument"]>(
      `${API}/secret-folders/:id/secrets`,
      async ({ params, request }) => {
        const { name } = (await request.json()).data.attributes;
        const path = FOLDERS.find((folder) => idOf(folder.path) === params.id)?.path ?? "/";
        if (secrets.some((secret) => secret.path === path && secret.name === name)) {
          return refuse(409, "name_taken", `The folder already has a secret ${name}.`);
        }
        secrets.push({ path, name });
        return HttpResponse.json({ data: secretResource({ path, name }) }, { status: 201 });
      },
    ),
  ];
}
