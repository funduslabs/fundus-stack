import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { isDemoService } from "../../../services/isDemoService.ts";
import type { IClientAuthenticationFields } from "../interfaces/IClientAuthenticationFields.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";

/**
 * Whether a token request names the service that manages the demos as its
 * client, only to choose the grant that authenticates it
 * (`authenticateDemoService`).
 *
 * @param context - The request.
 * @param body - The form body.
 * @returns Whether it does, or `invalid_client` for a broken client authentication.
 */
export function isDemoServiceClient(
  context: IRequestContext,
  body: IClientAuthenticationFields,
): IResult<boolean, IRequestError> {
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  return ok(presented.value !== undefined && isDemoService(presented.value.clientId));
}
