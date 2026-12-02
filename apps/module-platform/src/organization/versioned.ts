import { FundusError } from "@funduslabs/core";
import type { PlatformFetch } from "@funduslabs/module-sdk";

/** JSON:API, the media type of the platform's documents. */
const JSON_API = "application/vnd.api+json";

/** A resource as read, with the `ETag` that a change of it must match. */
export interface Versioned<TAttributes> {
  readonly attributes: TAttributes;
  readonly etag: string;
}

/**
 * Reads a resource of the platform with its `ETag`. Screens read before
 * they ask the user, so the confirmation describes the state the change
 * is sent against; an answer without an `ETag` is refused (`conflict`).
 */
export async function readVersioned<TAttributes>(
  fetch: PlatformFetch,
  path: string,
): Promise<Versioned<TAttributes>> {
  const response = await fetch(path, { headers: { accept: JSON_API } });
  const etag = response.headers.get("etag");
  const { data } = (await response.json()) as { data: { attributes: TAttributes } };
  if (etag === null) throw new FundusError("conflict", "The platform sent no ETag.", { status: 409 });
  return { attributes: data.attributes, etag };
}

export interface PatchVersionedInput {
  /** The resource's path, e.g. `/api/platform/v1/organization/licenses/lic_1`. */
  readonly path: string;
  /** The resource type, `licenses` or `applications`. */
  readonly type: string;
  readonly id: string;
  /** The `ETag` of the state the user decided on. */
  readonly etag: string;
  readonly attributes: Readonly<Record<string, unknown>>;
}

/**
 * Changes attributes of a resource with `If-Match`: when anyone changed it
 * since it was read, the platform answers 412 and nothing changes.
 */
export async function patchVersioned(fetch: PlatformFetch, input: PatchVersionedInput): Promise<void> {
  const response = await fetch(input.path, {
    method: "PATCH",
    headers: { accept: JSON_API, "content-type": JSON_API, "if-match": input.etag },
    body: JSON.stringify({ data: { type: input.type, id: input.id, attributes: input.attributes } }),
  });
  await response.body?.cancel();
}
