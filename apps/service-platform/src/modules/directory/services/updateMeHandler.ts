import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toUserResource } from "../../../services/toUserResource.ts";
import { updateMe } from "./updateMe.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateMeRequest } from "../interfaces/IUpdateMeRequest.ts";

/**
 * `PATCH /auth/me`: changes the calling user's own language and theme.
 *
 * @param context - The request, whose caller is the user changed.
 * @param input - The change document with the new language and theme.
 * @returns The `200` answer with the changed user, or why it was not changed.
 */
export async function updateMeHandler(
  context: IRequestContext,
  input: IUpdateMeRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await updateMe(context, input);
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 200, resource: toUserResource(context, user.value) }));
}
