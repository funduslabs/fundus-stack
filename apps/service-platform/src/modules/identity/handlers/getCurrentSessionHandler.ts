import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toSessionResource } from "../mappers/toSessionResource.ts";
import { readCurrentSession } from "../services/readCurrentSession.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { GetCurrentSessionRequest } from "../interfaces/GetCurrentSessionRequest.ts";

/**
 * `GET /auth/sessions/current`: the session of the request.
 */
export async function getCurrentSessionHandler(
  context: RequestContext,
  input: GetCurrentSessionRequest,
): Promise<OperationResult> {
  const resource = toSessionResource(context, await readCurrentSession(context));
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
}
