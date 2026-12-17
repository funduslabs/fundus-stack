import type { PlatformFetch } from "@fundusstack/module-sdk";

/** The JSON:API media type of the platform API. */
const JSON_API = "application/vnd.api+json";

/** A resource object of a JSON:API document. */
export interface ResourceObject<TAttributes> {
  readonly id: string;
  readonly attributes: TAttributes;
}

/** A JSON:API document with one resource, and its `ETag` for writes (`If-Match`). */
export interface ReadDocument<TAttributes> {
  readonly data: ResourceObject<TAttributes>;
  readonly etag: string | undefined;
}

/** A page of a JSON:API collection and the cursor of the next one. */
export interface ReadCollection<TAttributes> {
  readonly data: readonly ResourceObject<TAttributes>[];
  readonly next: string | undefined;
}

/** `GET` of one resource with its `ETag`; errors are the `FundusError`s of `fetch`. */
export async function readDocument<TAttributes>(
  fetch: PlatformFetch,
  path: string,
  signal?: AbortSignal,
): Promise<ReadDocument<TAttributes>> {
  const response = await fetch(path, { headers: { accept: JSON_API }, ...(signal ? { signal } : {}) });
  const body: { data: ResourceObject<TAttributes> } = await response.json();
  return { data: body.data, etag: response.headers.get("etag") ?? undefined };
}

/** `GET` of a collection page; `next` is the path of the next page, if any. */
export async function readCollection<TAttributes>(
  fetch: PlatformFetch,
  path: string,
  signal?: AbortSignal,
): Promise<ReadCollection<TAttributes>> {
  const response = await fetch(path, { headers: { accept: JSON_API }, ...(signal ? { signal } : {}) });
  const body: { data: ResourceObject<TAttributes>[]; links?: { next?: string | null } } =
    await response.json();
  const next = body.links?.next ?? undefined;
  return { data: body.data, next: next === undefined ? undefined : nextPathOf(path, next) };
}

/** A write: its method and path, and its options. */
interface WriteRequest {
  /** The method of the write. */
  readonly method: "POST" | "PATCH" | "DELETE";
  /** The path of the resource or collection. */
  readonly path: string;
  /** The JSON:API request document. */
  readonly body?: unknown;
  /** The resource's `ETag`, sent as `If-Match`. */
  readonly etag?: string | undefined;
  /** Sends a new `Idempotency-Key`, for `POST`s that create or send something. */
  readonly idempotent?: boolean;
}

/**
 * A `POST`, `PATCH` or `DELETE` of the platform API with the session of
 * the page. Returns the answer's document, or `undefined` for `204`.
 */
export async function writeDocument<TAttributes = unknown>(
  fetch: PlatformFetch,
  options: WriteRequest,
): Promise<ReadDocument<TAttributes> | undefined> {
  const headers = new Headers({ accept: JSON_API });
  if (options.body !== undefined) headers.set("content-type", JSON_API);
  if (options.etag !== undefined) headers.set("if-match", options.etag);
  if (options.idempotent === true) headers.set("idempotency-key", crypto.randomUUID());
  const response = await fetch(options.path, {
    method: options.method,
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  if (response.status === 204) return undefined;
  const body: { data: ResourceObject<TAttributes> } = await response.json();
  return { data: body.data, etag: response.headers.get("etag") ?? undefined };
}

/**
 * The next page of the collection at `path`: the `page[after]` cursor of
 * the platform's link on the same collection, with the filter and sort of
 * the first request. A link elsewhere, or without a new cursor, ends the
 * collection.
 */
function nextPathOf(path: string, link: string): string | undefined {
  const origin = globalThis.location.origin;
  const current = new URL(path, origin);
  const next = new URL(link, origin);
  const after = next.searchParams.get("page[after]");
  if (next.origin !== origin || next.pathname !== current.pathname) return undefined;
  if (after === null || after === "" || after === current.searchParams.get("page[after]")) return undefined;
  current.searchParams.set("page[after]", after);
  return `${current.pathname}${current.search}`;
}
