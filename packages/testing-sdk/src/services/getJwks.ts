import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/auth/oauth/jwks`: the one signing key of the fake
 * platform.
 *
 * @param input - The request, the response to write and the fake platform's state with its signer.
 * @returns Nothing; the key set is always written with `200`.
 */
export async function getJwks(input: IFakeRequest): Promise<IResult<void, IFakeError>> {
  sendJson(input.response, {
    status: 200,
    contentType: "application/jwk-set+json",
    headers: { "cache-control": "public, max-age=60" },
    body: input.state.signer.jwks,
  });
  return ok(undefined);
}
