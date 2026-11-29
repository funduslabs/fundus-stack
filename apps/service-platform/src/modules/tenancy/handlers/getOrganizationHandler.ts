import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createResourceResult } from "../../../http/jsonApi/createResourceResult.ts";
import { parseFieldsets } from "../../../http/jsonApi/parseFieldsets.ts";
import { toOrganizationResource } from "../mappers/toOrganizationResource.ts";
import { readOrganization } from "../services/readOrganization.ts";

/**
 * `GET /organization`: the organization of the host, for its members.
 */
export const getOrganizationHandler: OperationHandler<"getOrganization"> = async (context, input) =>
  createResourceResult({
    status: 200,
    resource: toOrganizationResource(context, await readOrganization(context)),
    fieldsets: parseFieldsets(input.query),
  });
