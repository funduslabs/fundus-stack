import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createResourceDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toSessionResource } from "./toSessionResource.ts";
import { readCurrentSession } from "./readCurrentSession.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { GetCurrentSessionRequest } from "../interfaces/GetCurrentSessionRequest.ts";

/**
 * `GET /auth/sessions/current`: the session of the request.
 *
 * @param context - The context of the request.
 * @param input - The validated request.
 * @returns The answer, or why the session cannot be read.
 */
export async function getCurrentSessionHandler(
  context: RequestContext,
  input: GetCurrentSessionRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const session = await readCurrentSession(context);
  if (!session.isOk) return session;
  const resource = toSessionResource(context, session.value);
  return ok({
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  });
}
