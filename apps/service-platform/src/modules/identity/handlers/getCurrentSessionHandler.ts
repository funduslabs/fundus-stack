import { applySparseFieldsets, createResourceDocument, parseFieldsets } from "@fundusstack/server";
import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { toSessionResource } from "../mappers/toSessionResource.ts";
import { readCurrentSession } from "../services/readCurrentSession.ts";

/**
 * `GET /auth/sessions/current`: the session of the request.
 */
export const getCurrentSessionHandler: OperationHandler<"getCurrentSession"> = async (context, input) => {
  const resource = toSessionResource(context, await readCurrentSession(context));
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
};
