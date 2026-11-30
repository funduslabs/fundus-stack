import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { readApplication } from "../services/readApplication.ts";

/**
 * `GET /organization/applications/{id}`: one application.
 */
export const getApplicationHandler: OperationHandler<"getApplication"> = async (context, input) =>
  createResourceResult({
    status: 200,
    resource: toApplicationResource(
      context,
      await readApplication(context, { applicationId: input.path.id }),
    ),
    fieldsets: parseFieldsets(input.query),
  });
