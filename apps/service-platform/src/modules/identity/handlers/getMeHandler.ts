import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { applySparseFieldsets } from "../../../http/jsonApi/applySparseFieldsets.ts";
import { createResourceDocument } from "../../../http/jsonApi/createResourceDocument.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toUserResource } from "../../directory/index.ts";
import { readMe } from "../services/readMe.ts";

/**
 * `GET /auth/me`: the calling user. `include` is accepted; the related
 * teams, roles and permissions follow with the modules that own them.
 */
export const getMeHandler: OperationHandler<"getMe"> = async (context, input) => {
  const resource = toUserResource(context, await readMe(context));
  return {
    status: 200,
    document: createResourceDocument({
      resource: applySparseFieldsets({ resource, fieldsets: parseFieldsets(input.query) }),
    }),
  };
};
