import { createResourceResult, type OperationResult } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { updateMe } from "../services/updateMe.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { UpdateMeRequest } from "../interfaces/UpdateMeRequest.ts";

/**
 * `PATCH /auth/me`: changes the calling user's own language and theme.
 */
export async function updateMeHandler(
  context: RequestContext,
  input: UpdateMeRequest,
): Promise<OperationResult> {
  const user = await updateMe(context, input);
  return createResourceResult({ status: 200, resource: toUserResource(context, user) });
}
