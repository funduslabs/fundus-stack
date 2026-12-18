import { createJsonResponse } from "../../../services/createJsonResponse.ts";
import { computeEtag } from "../../../services/computeEtag.ts";
import { jsonApiMediaType } from "../../../constants/jsonApiMediaType.ts";
import type { SystemResponseInput } from "../interfaces/SystemResponseInput.ts";

/**
 * A JSON:API response of health or version: the document, `no-store`, and
 * the strong `ETag` of its resource when it has one.
 */
export function createSystemResponse(input: SystemResponseInput): Response {
  const resource = "data" in input.body ? input.body.data : undefined;
  return createJsonResponse({
    status: input.status,
    body: input.body,
    contentType: jsonApiMediaType,
    headers: {
      "cache-control": "no-store",
      ...(resource === undefined ? {} : { etag: computeEtag(resource) }),
    },
  });
}
