import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createResourceResult,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { readSignInMethods } from "./readSignInMethods.ts";
import { toSignInMethodsResource } from "./toSignInMethodsResource.ts";

/**
 * `GET /auth/sign-in-methods`: what the sign-in screen of this host offers.
 *
 * @param context - The request.
 * @returns The `200`, or the `404` of a host that serves no sign-in.
 */
export async function getSignInMethodsHandler(
  context: IRequestContext,
): Promise<IResult<IOperationResult, IRequestError>> {
  const methods = await readSignInMethods(context);
  if (!methods.isOk) return methods;
  return ok(createResourceResult({ status: 200, resource: toSignInMethodsResource(methods.value) }));
}
