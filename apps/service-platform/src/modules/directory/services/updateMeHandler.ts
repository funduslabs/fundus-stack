import { type IResult, ok } from "@fundusstack/core";
import { createResourceResult, type OperationResult, type RequestError } from "@fundusstack/server";
import { toUserResource } from "../../../services/toUserResource.ts";
import { updateMe } from "./updateMe.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { UpdateMeRequest } from "../interfaces/UpdateMeRequest.ts";

/**
 * `PATCH /auth/me`: changes the calling user's own language and theme.
 */
export async function updateMeHandler(
  context: RequestContext,
  input: UpdateMeRequest,
): Promise<IResult<OperationResult, RequestError>> {
  const user = await updateMe(context, input);
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 200, resource: toUserResource(context, user.value) }));
}
