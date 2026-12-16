import { type IResult, ok } from "@fundusstack/core";
import type { FakeError } from "../interfaces/FakeError.ts";
import type { FakeRequest } from "../interfaces/FakeRequest.ts";
import { sendJson } from "../services/sendJson.ts";

/**
 * `GET /api/platform/v1/auth/oauth/jwks`: the one signing key of the fake
 * platform (ADR G-0012 §4).
 */
export async function getJwks(input: FakeRequest): Promise<IResult<void, FakeError>> {
  sendJson(input.response, {
    status: 200,
    contentType: "application/jwk-set+json",
    headers: { "cache-control": "public, max-age=60" },
    body: input.state.signer.jwks,
  });
  return ok(undefined);
}
