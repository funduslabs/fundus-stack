import type { PlatformFetch } from "@fundusstack/module-sdk";
import { JSON_API } from "../constants/JSON_API.ts";
import type { IPatchVersionedArgs } from "../interfaces/IPatchVersionedArgs.ts";

/**
 * Changes attributes of a resource with `If-Match`: when anyone changed it
 * since it was read, the platform answers 412 and nothing changes. Errors
 * are the `FundusError`s of `fetch`.
 *
 * @param fetch The platform API with the session of the page.
 * @param input The resource, the `ETag` and the attributes to change.
 */
export async function patchVersioned(fetch: PlatformFetch, input: IPatchVersionedArgs): Promise<void> {
  const response = await fetch(input.path, {
    method: "PATCH",
    headers: { accept: JSON_API, "content-type": JSON_API, "if-match": input.etag },
    body: JSON.stringify({ data: { type: input.type, id: input.id, attributes: input.attributes } }),
  });
  await response.body?.cancel();
}
