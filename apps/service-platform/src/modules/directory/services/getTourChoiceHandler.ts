import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
  parseFieldsets,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IGetTourChoiceRequest } from "../interfaces/IGetTourChoiceRequest.ts";
import { readMe } from "./readMe.ts";
import { toTourChoiceResource } from "./toTourChoiceResource.ts";

/**
 * `GET /auth/me/tour-choice`: whether the calling user still has to be asked
 * if they want a tour, and what they answered.
 *
 * @param context - The request, whose caller is the user.
 * @param input - The query of the request, which may select sparse fieldsets.
 * @returns The `200` answer with the choice, or the `404` of a caller that is no user.
 */
export async function getTourChoiceHandler(
  context: IRequestContext,
  input: IGetTourChoiceRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const user = await readMe(context);
  if (!user.isOk) return user;
  return ok(
    createResourceResult({
      status: 200,
      resource: toTourChoiceResource(user.value),
      fieldsets: parseFieldsets(input.query),
    }),
  );
}
