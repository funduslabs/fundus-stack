import type { components } from "@fundusstack/platform-sdk";
import { http, HttpResponse, type RequestHandler } from "msw";
import * as fixtures from "./secretFixtures.ts";

/** Any origin: Storybook's, or a static Storybook of an end-to-end run. */
const API = "*/api/platform/v1";
const JSON_API = "application/vnd.api+json";

type Right = components["schemas"]["SecretRight"];

export interface SecretHandlersOptions {
  /** The user's rights on every folder of the secrets; all of them by default for whoever manages them, else none. */
  readonly secretRights?: readonly Right[];
  /** The only folders the user holds these rights on, by path; every folder by default. */
  readonly secretPaths?: readonly string[];
  /** The source that backs `/payments/db` does not answer. */
  readonly isSecretSourceDown?: boolean;
}

/** A JSON:API resource object as the fake keeps it. */
interface Resource {
  readonly type: string;
  readonly id: string;
  attributes: Record<string, any>;
  relationships?: Record<string, { data?: any }>;
}

function document(body: Record<string, unknown>, init: { status?: number; etag?: string } = {}) {
  return HttpResponse.json(body, {
    status: init.status ?? 200,
    headers: { "content-type": JSON_API, ...(init.etag === undefined ? {} : { etag: init.etag }) },
  });
}

function refuse(status: number, code: string, detail: string, meta?: Record<string, unknown>) {
  return document({ errors: [{ status: String(status), code, detail, ...(meta && { meta }) }] }, { status });
}

const notFound = () => refuse(404, "not_found", "Not found.");
const list = (data: readonly unknown[]) => document({ data, links: { next: null } });
const refusedUrl = () =>
  document(
    {
      errors: [
        {
          status: "422",
          code: "validation_failed",
          detail: "The URL must be https.",
          source: { pointer: "/data/attributes/url" },
        },
      ],
    },
    { status: 422 },
  );
const sourceDown = () => refuse(503, "secret_source_unavailable", "The source cannot be reached.");

/** The made-up value of a secret of the stories. */
export const storyValueOf = (name: string): string => `story-value-of-${name.toLowerCase()}`;

/** An id of an entry of the source, always the same for the same path. */
function entryIdOf(path: string): string {
  const sum = Array.from(path).reduce((total, char) => (total * 31 + (char.codePointAt(0) ?? 0)) % 1e12, 7);
  return `01900000-001c-7000-8001-${String(sum).padStart(12, "0")}`;
}

const isInSource = (path: string): boolean => path === "/payments/db" || path.startsWith("/payments/db/");
const sourcePathOf = (path: string): string => `/kv/payments${path.slice("/payments/db".length)}`;
const joined = (path: string, name: string): string => (path === "/" ? `/${name}` : `${path}/${name}`);

/**
 * The secrets API of the stories, in memory from `secretFixtures.ts`:
 * folders with the user's rights, secrets whose values only `reveal`
 * answers, a source that is browsed live, rights and bindings, which block a
 * deletion. Every call starts from the fixtures again.
 */
export function secretHandlers(permissions: () => readonly string[], options: SecretHandlersOptions = {}) {
  const folders = structuredClone(fixtures.secretFolders) as Resource[];
  const secrets = structuredClone(fixtures.secrets) as Resource[];
  const grants = structuredClone(fixtures.secretFolderGrants);
  const bindings = structuredClone(fixtures.secretBindings);
  const values = new Map(secrets.map(({ id, attributes }) => [id, storyValueOf(attributes["name"])]));
  const sources = structuredClone(fixtures.secretSources) as Resource[];
  const sourceOf = (id: unknown) => sources.find((source) => source.id === id);
  /** A source registered in a story was not configured yet, so it refuses the platform. */
  const stateOf = ({ id }: Resource) => {
    if (id === fixtures.DOWN_VAULT || options.isSecretSourceDown === true) return { status: "unavailable" };
    return id === fixtures.OPS_VAULT
      ? { status: "ok", contractVersion: "1.0.0" }
      : { status: "unauthorized" };
  };
  let created = 0;
  const nextId = () => `01900000-001b-7000-8001-${String((created += 1)).padStart(12, "0")}`;
  const etagOf = (resource: Resource) => `"${resource.attributes["updatedAt"]}"`;
  const rightsOn = (path: string): readonly Right[] => {
    const isManager = permissions().includes("platform.manage_secrets");
    const rights = options.secretRights ?? (isManager ? ["list", "reveal", "write", "manage", "use"] : []);
    const paths = options.secretPaths ?? ["/"];
    return paths.some((given) => given === "/" || path === given || path.startsWith(`${given}/`))
      ? rights
      : [];
  };
  const visibleFolders = () => folders.filter(({ attributes }) => rightsOn(attributes["path"]).length > 0);
  const folderOf = (id: unknown) => visibleFolders().find((folder) => folder.id === id);
  const secretOf = (id: unknown) =>
    secrets.find((secret) => secret.id === id && rightsOn(secret.attributes["path"]).length > 0);
  const usedBy = (isUsed: (reference: string) => boolean) => {
    const consumers = bindings
      .filter(({ attributes }) => isUsed(attributes.reference ?? ""))
      .map(({ id, attributes, relationships }) => ({
        secretBindingId: id,
        reference: attributes.reference,
        consumer: relationships?.consumer?.data?.id,
        ...(attributes.object && { object: attributes.object }),
        ...(attributes.declaredName && { declaredName: attributes.declaredName }),
      }));
    if (consumers.length === 0) return undefined;
    return refuse(409, "secret_in_use", "Services still use this.", { consumers, hasMoreConsumers: false });
  };
  const entriesAt = (sourcePath: string, entryPath: string, reference?: (name: string) => string) =>
    fixtures.sourceTree[sourcePath]?.map(({ kind, name }) => {
      const isBindable = kind === "folder" || /^[A-Z_][A-Z0-9_]*$/u.test(name);
      return {
        type: "secret-entries",
        id: entryIdOf(`${sourcePath}/${name}`),
        attributes: {
          kind,
          name,
          path: entryPath,
          isBindable,
          ...(kind === "secret" && { version: "7", updatedAt: "2026-12-02T08:00:00Z" }),
          ...(kind === "secret" && isBindable && reference && { reference: reference(name) }),
        },
      };
    });
  /** The secrets of the source at a path of the store, as `GET /secrets?filter[path]=…` answers them. */
  const sourceSecretsAt = (path: string) =>
    (entriesAt(sourcePathOf(path), "/", (name) => `secret:/${path}/${name}`) ?? [])
      .filter(({ attributes }) => attributes.kind === "secret" && attributes.isBindable)
      .map(({ id, attributes }) => ({
        type: "secrets",
        id,
        attributes: {
          name: attributes.name,
          path,
          reference: attributes.reference,
          sourceName: "Ops vault",
          version: attributes.version,
          updatedAt: attributes.updatedAt,
        },
        relationships: { folder: { data: { type: "secret-folders", id: fixtures.PAYMENTS_DB } } },
      }));
  const handlers: RequestHandler[] = [
    http.get(`${API}/secret-folders`, () => list(visibleFolders())),
    http.get(`${API}/secret-folders/:id`, ({ params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      return document(
        { data: folder, meta: { rights: rightsOn(folder.attributes["path"]) } },
        { etag: etagOf(folder) },
      );
    }),
    http.delete(`${API}/secret-folders/:id`, ({ params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      const path: string = folder.attributes["path"];
      const blocked = usedBy((reference) => reference.startsWith(`secret:/${path}/`));
      if (blocked !== undefined) return blocked;
      const isFull =
        secrets.some(({ attributes }) => attributes["path"] === path) ||
        folders.some(({ attributes }) => attributes["path"].startsWith(`${path}/`));
      if (isFull) return refuse(409, "secret_folder_not_empty", "The folder is not empty.");
      folders.splice(folders.indexOf(folder), 1);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post(`${API}/secret-folders/:id/secret-folders`, async ({ request, params }) => {
      const parent = folderOf(params["id"]);
      if (parent === undefined) return notFound();
      const { data } = (await request.json()) as { data: Resource };
      const path = joined(parent.attributes["path"], data.attributes["name"]);
      if (folders.some(({ attributes }) => attributes["path"] === path))
        return refuse(409, "name_taken", "The folder has this name already.");
      const source = fixtures.secretSources.find(({ id }) => id === data.relationships?.["source"]?.data?.id);
      if (source === undefined && data.attributes["sourcePath"] !== undefined)
        return refuse(400, "invalid_request", "Name the source this path is in.");
      const now = new Date().toISOString();
      const folder: Resource = {
        type: "secret-folders",
        id: nextId(),
        attributes: {
          name: data.attributes["name"],
          path,
          createdAt: now,
          updatedAt: now,
          ...(source && { sourceName: source.attributes.name, sourcePath: data.attributes["sourcePath"] }),
        },
        relationships: {
          parent: { data: { type: "secret-folders", id: parent.id } },
          ...(source && { source: { data: { type: "secret-sources", id: source.id } } }),
        },
      };
      folders.push(folder);
      return document({ data: folder }, { status: 201, etag: etagOf(folder) });
    }),
    http.post(`${API}/secret-folders/:id/secrets`, async ({ request, params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      const { data } = (await request.json()) as { data: Resource };
      const { name, value } = data.attributes;
      const path: string = folder.attributes["path"];
      if (secrets.some(({ attributes }) => attributes["path"] === path && attributes["name"] === name))
        return refuse(409, "name_taken", "The folder has this name already.");
      const now = new Date().toISOString();
      const secret: Resource = {
        type: "secrets",
        id: nextId(),
        attributes: {
          name,
          path,
          reference: `secret:/${path === "/" ? "" : path}/${name}`,
          version: "v1",
          createdAt: now,
          updatedAt: now,
        },
        relationships: { folder: { data: { type: "secret-folders", id: folder.id } } },
      };
      secrets.push(secret);
      values.set(secret.id, value);
      return document({ data: secret }, { status: 201, etag: etagOf(secret) });
    }),
    http.get(`${API}/secret-folders/:id/secret-entries`, ({ request, params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      if (options.isSecretSourceDown === true) return sourceDown();
      const entryPath = new URL(request.url).searchParams.get("filter[path]") ?? "/";
      const below = entryPath === "/" ? "" : entryPath;
      const entries = entriesAt(
        `${folder.attributes["sourcePath"]}${below}`,
        entryPath,
        (name) => `secret:/${folder.attributes["path"]}${below}/${name}`,
      );
      return entries === undefined ? refuse(404, "secret_not_found", "Nothing is there.") : list(entries);
    }),
    http.post(`${API}/secret-folders/:id/reveal`, async ({ request, params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      if (options.isSecretSourceDown === true) return sourceDown();
      const { data } = (await request.json()) as { data: Resource };
      return document({ data: folder, meta: { secret: storyValueOf(data.attributes["name"]) } });
    }),
    http.get(`${API}/secret-folders/:id/secret-folder-grants`, ({ params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      const path: string = folder.attributes["path"];
      const isAbove = (above: string) => above === "/" || path === above || path.startsWith(`${above}/`);
      return list(grants.map(({ grant }) => grant).filter((grant) => isAbove(grant.attributes.path ?? "/")));
    }),
    http.post(`${API}/secret-folders/:id/secret-folder-grants`, async ({ request, params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      const { data } = (await request.json()) as { data: Resource };
      const grant = {
        type: "secret-folder-grants",
        id: nextId(),
        attributes: {
          shouldIncludeSubteams: false,
          ...data.attributes,
          path: folder.attributes["path"],
          createdAt: new Date().toISOString(),
        },
        relationships: data.relationships ?? {},
      } as const;
      grants.push({ folder: folder.id, grant });
      return document({ data: grant }, { status: 201, etag: '"1"' });
    }),
    http.delete(`${API}/secret-folders/:id/secret-folder-grants/:grantId`, ({ params }) => {
      const index = grants.findIndex(
        ({ folder, grant }) => folder === params["id"] && grant.id === params["grantId"],
      );
      if (index === -1) return notFound();
      grants.splice(index, 1);
      return new HttpResponse(null, { status: 204 });
    }),
    http.get(`${API}/secrets`, ({ request }) => {
      const query = new URL(request.url).searchParams;
      const path = query.get("filter[path]");
      const search = query.get("filter[search]")?.toLowerCase();
      const names = query.get("filter[name]")?.split(",");
      if (path !== null && isInSource(path) && options.isSecretSourceDown === true) return sourceDown();
      const found: { attributes: Record<string, any> }[] =
        path !== null && isInSource(path)
          ? sourceSecretsAt(path)
          : secrets.filter(({ attributes }) => path === null || attributes["path"] === path);
      return list(
        found
          .filter(({ attributes }) => rightsOn(attributes["path"]).length > 0)
          .filter(({ attributes }) => names === undefined || names.includes(attributes["name"]))
          .filter(
            ({ attributes }) =>
              search === undefined ||
              `${attributes["path"]} ${attributes["name"]}`.toLowerCase().includes(search),
          )
          .toSorted((a, b) => a.attributes["name"].localeCompare(b.attributes["name"])),
      );
    }),
    http.get(`${API}/secrets/:id`, ({ params }) => {
      const secret = secretOf(params["id"]);
      if (secret === undefined) return notFound();
      return document(
        { data: secret, meta: { rights: rightsOn(secret.attributes["path"]) } },
        { etag: etagOf(secret) },
      );
    }),
    http.patch(`${API}/secrets/:id`, async ({ request, params }) => {
      const secret = secretOf(params["id"]);
      if (secret === undefined) return notFound();
      if (request.headers.get("if-match") !== etagOf(secret))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      const { data } = (await request.json()) as { data: Resource };
      values.set(secret.id, data.attributes["value"]);
      const now = new Date().toISOString();
      secret.attributes = { ...secret.attributes, version: `v-${now}`, updatedAt: now };
      return document({ data: secret }, { etag: etagOf(secret) });
    }),
    http.delete(`${API}/secrets/:id`, ({ params }) => {
      const secret = secretOf(params["id"]);
      if (secret === undefined) return notFound();
      const blocked = usedBy((reference) => reference === secret.attributes["reference"]);
      if (blocked !== undefined) return blocked;
      secrets.splice(secrets.indexOf(secret), 1);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post(`${API}/secrets/:id/reveal`, ({ params }) => {
      const secret = secretOf(params["id"]);
      if (secret === undefined) return notFound();
      if (!rightsOn(secret.attributes["path"]).includes("reveal"))
        return refuse(403, "permission_missing", "Needs the right reveal.");
      return document({ data: secret, meta: { secret: values.get(secret.id) } });
    }),
    http.get(`${API}/secret-bindings`, ({ request }) => {
      const reference = new URL(request.url).searchParams.get("filter[reference]");
      return list(bindings.filter(({ attributes }) => attributes.reference === reference));
    }),
    http.post(`${API}/secret-folders/:id/import`, async ({ request, params }) => {
      const folder = folderOf(params["id"]);
      if (folder === undefined) return notFound();
      const { data } = (await request.json()) as { data: Resource };
      const lines = String(data.attributes["content"])
        .split("\n")
        .filter((line) => /\S/u.test(line));
      const names = lines.map((line) => line.split("=")[0] ?? "");
      const badName = names.findIndex((name) => !/^[A-Z_][A-Z0-9_]*$/u.test(name));
      if (badName !== -1)
        return refuse(422, "validation_failed", `The name of entry ${badName + 1} is not valid.`);
      const path: string = folder.attributes["path"];
      const isThere = (name: string) =>
        secrets.some(({ attributes }) => attributes["path"] === path && attributes["name"] === name);
      const existing = names.filter(isThere);
      const added = names.filter((name) => !isThere(name));
      const now = new Date().toISOString();
      for (const name of added)
        secrets.push({
          type: "secrets",
          id: nextId(),
          attributes: { name, path, reference: `secret:/${path}/${name}`, createdAt: now, updatedAt: now },
          relationships: { folder: { data: { type: "secret-folders", id: folder.id } } },
        });
      const isReplacing = data.attributes["shouldReplace"] === true;
      return document({
        data: folder,
        meta: {
          created: added,
          replaced: isReplacing ? existing : [],
          skipped: isReplacing ? [] : existing,
        },
      });
    }),
    http.get(`${API}/secret-sources`, () => list(sources)),
    http.post(`${API}/secret-sources`, async ({ request }) => {
      const { data } = (await request.json()) as { data: Resource };
      if (sources.some(({ attributes }) => attributes["slug"] === data.attributes["slug"]))
        return refuse(409, "slug_taken", "The slug is taken.");
      if (!String(data.attributes["url"]).startsWith("https:")) return refusedUrl();
      const now = new Date().toISOString();
      const source: Resource = {
        type: "secret-sources",
        id: nextId(),
        attributes: { ...data.attributes, createdAt: now, updatedAt: now },
      };
      sources.push(source);
      return document(
        { data: source, meta: { state: stateOf(source) } },
        { status: 201, etag: etagOf(source) },
      );
    }),
    http.get(`${API}/secret-sources/:id`, ({ params }) => {
      const source = sourceOf(params["id"]);
      return source === undefined ? notFound() : document({ data: source }, { etag: etagOf(source) });
    }),
    http.patch(`${API}/secret-sources/:id`, async ({ request, params }) => {
      const source = sourceOf(params["id"]);
      if (source === undefined) return notFound();
      if (request.headers.get("if-match") !== etagOf(source))
        return refuse(412, "precondition_failed", "It changed meanwhile.");
      const { data } = (await request.json()) as { data: Resource };
      if (!String(data.attributes["url"]).startsWith("https:")) return refusedUrl();
      source.attributes = {
        ...source.attributes,
        ...data.attributes,
        updatedAt: new Date().toISOString(),
      };
      return document({ data: source, meta: { state: stateOf(source) } }, { etag: etagOf(source) });
    }),
    http.delete(`${API}/secret-sources/:id`, ({ params }) => {
      const source = sourceOf(params["id"]);
      if (source === undefined) return notFound();
      const backed = folders.filter(({ relationships }) => relationships?.["source"]?.data?.id === source.id);
      const blocked = usedBy((reference) =>
        backed.some(({ attributes }) => reference.startsWith(`secret:/${attributes["path"]}/`)),
      );
      if (blocked !== undefined) return blocked;
      if (backed.length > 0) return refuse(409, "secret_source_has_folders", "Folders show it.");
      sources.splice(sources.indexOf(source), 1);
      return new HttpResponse(null, { status: 204 });
    }),
    http.post(`${API}/secret-sources/:id/test`, ({ params }) => {
      const source = sourceOf(params["id"]);
      return source === undefined ? notFound() : document({ data: source, meta: { state: stateOf(source) } });
    }),
    http.get(`${API}/secret-sources/:id/secret-entries`, ({ request, params }) => {
      if (params["id"] !== fixtures.OPS_VAULT) return sourceDown();
      const path = new URL(request.url).searchParams.get("filter[path]") ?? "/";
      const entries = entriesAt(path, path);
      return entries === undefined ? refuse(404, "secret_not_found", "Nothing is there.") : list(entries);
    }),
  ];
  return handlers;
}
