import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toTokenResource } from "../mappers/toTokenResource.ts";
import { createToken } from "../services/createToken.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { CreateUserTokenRequest } from "../interfaces/CreateUserTokenRequest.ts";

/**
 * `POST /organization/users/{id}/tokens`: creates a personal access token
 * for the caller; the secret is in `meta.secret` this once.
 */
export async function createUserTokenHandler(
  context: RequestContext,
  input: CreateUserTokenRequest,
): Promise<OperationResult> {
  const { attributes } = input.body.data;
  const created = await createToken(context, {
    holder: { type: "user", id: input.path.id },
    name: attributes.name,
    expiresAt: attributes.expiresAt,
  });
  return createResourceResult({
    status: 201,
    resource: toTokenResource(context, created.token),
    meta: { secret: created.secret },
  });
}
