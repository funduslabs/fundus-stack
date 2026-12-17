import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IReadDocument } from "../interfaces/IReadDocument.ts";
import type { IResourceObject } from "../interfaces/IResourceObject.ts";
import type { IWriteRequest } from "../interfaces/IWriteRequest.ts";

/**
 * A `POST`, `PATCH` or `DELETE` of the platform API with the session of
 * the page. Errors are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param options The method, path, document and headers of the write.
 * @returns The answer's document, or `undefined` for `204`.
 */
export async function writeDocument<TAttributes = unknown>(
  fetch: PlatformFetch,
  options: IWriteRequest,
): Promise<IReadDocument<TAttributes> | undefined> {
  const headers = new Headers({ accept: JSON_API });
  if (options.body !== undefined) headers.set("content-type", JSON_API);
  if (options.etag !== undefined) headers.set("if-match", options.etag);
  if (options.isIdempotent === true) headers.set("idempotency-key", crypto.randomUUID());
  const response = await fetch(options.path, {
    method: options.method,
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
  if (response.status === 204) return undefined;
  const body: { data: IResourceObject<TAttributes> } = await response.json();
  return { data: body.data, etag: response.headers.get("etag") ?? undefined };
}
