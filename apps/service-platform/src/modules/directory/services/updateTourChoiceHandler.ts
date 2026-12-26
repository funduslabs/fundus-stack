import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IUpdateTourChoiceRequest } from "../interfaces/IUpdateTourChoiceRequest.ts";
import { toTourChoiceResource } from "./toTourChoiceResource.ts";
import { updateTourChoice } from "./updateTourChoice.ts";

/**
 * `PATCH /auth/me/tour-choice`: stores whether the calling user wants the
 * tour or explores alone.
 *
 * @param context - The request, whose caller is the user who answers.
 * @param input - The `If-Match` header and the document with the answer.
 * @returns The `200` answer with the choice, or why it was not stored.
 */
export async function updateTourChoiceHandler(
  context: IRequestContext,
  input: IUpdateTourChoiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await updateTourChoice(context, input);
  if (!user.isOk) return user;
  return ok(createResourceResult({ status: 200, resource: toTourChoiceResource(user.value) }));
}
