import { createJsonResponse } from "../../../services/createJsonResponse.ts";
import { computeEtag } from "../../../services/computeEtag.ts";
import { JSON_API_MEDIA_TYPE } from "../../../constants/JSON_API_MEDIA_TYPE.ts";
import type { ICreateSystemResponseArgs } from "../interfaces/ICreateSystemResponseArgs.ts";

/**
 * A JSON:API response of health or version: the document, `no-store`, and
 * the strong `ETag` of its resource when it has one.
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
