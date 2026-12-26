import { createJsonResponse } from "../../http/services/createJsonResponse.ts";
import { computeEtag } from "../../http/services/computeEtag.ts";
import { JSON_API_MEDIA_TYPE } from "../../http/constants/JSON_API_MEDIA_TYPE.ts";
import type { ICreateSystemResponseArgs } from "../interfaces/ICreateSystemResponseArgs.ts";

/**
 * A JSON:API response of health or version: the document, `no-store`, and
 * the strong `ETag` of its resource when it has one.
 *
 * @param input - The document, the status and whether the response carries an `ETag`.
 * @returns The JSON:API response with `Cache-Control: no-store` and, when the resource has one, its `ETag`.
 */
export function createSystemResponse(input: ICreateSystemResponseArgs): Response {
  const resource = "data" in input.body ? input.body.data : undefined;
  return createJsonResponse({
    status: input.status,
    body: input.body,
    contentType: JSON_API_MEDIA_TYPE,
    headers: {
      "cache-control": "no-store",
      ...(resource === undefined ? {} : { etag: computeEtag(resource) }),
    },
  });
}
