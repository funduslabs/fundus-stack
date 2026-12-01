import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTokenResource } from "../mappers/toTokenResource.ts";
import { createToken } from "../services/createToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateServiceAccountTokenRequest } from "../interfaces/CreateServiceAccountTokenRequest.ts";

/**
 * `POST /organization/service-accounts/{id}/tokens`: creates an API token
 * for a service account; the secret is in `meta.secret` this once.
 */
export async function createServiceAccountTokenHandler(
  context: RequestContext,
  input: CreateServiceAccountTokenRequest,
): Promise<OperationResult> {
  const { attributes } = input.body.data;
  const created = await createToken(context, {
    holder: { type: "service_account", id: input.path.id },
    name: attributes.name,
    expiresAt: attributes.expiresAt,
  });
  return createResourceResult({
    status: 201,
    resource: toTokenResource(context, created.token),
    meta: { secret: created.secret },
  });
}
