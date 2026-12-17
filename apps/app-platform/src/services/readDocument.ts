import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IReadDocument } from "../interfaces/IReadDocument.ts";
import type { IResourceObject } from "../interfaces/IResourceObject.ts";

/**
 * `GET` of one resource with its `ETag`; errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param path The path of the resource.
 * @param signal Aborts the read.
 * @returns The resource and its `ETag`.
 */
export async function readDocument<TAttributes>(
  fetch: PlatformFetch,
  path: string,
  signal?: AbortSignal,
): Promise<IReadDocument<TAttributes>> {
  const response = await fetch(path, { headers: { accept: JSON_API }, ...(signal ? { signal } : {}) });
  const body: { data: IResourceObject<TAttributes> } = await response.json();
  return { data: body.data, etag: response.headers.get("etag") ?? undefined };
}
