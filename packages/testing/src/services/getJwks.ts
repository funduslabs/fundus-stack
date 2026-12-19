import { type IResult, ok } from "@fundusstack/core";
import type { IFakeError } from "../interfaces/IFakeError.ts";
import type { IFakeRequest } from "../interfaces/IFakeRequest.ts";
import { sendJson } from "./sendJson.ts";

/**
 * `GET /api/platform/v1/auth/oauth/jwks`: the one signing key of the fake
 * platform (ADR G-0012 §4).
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
