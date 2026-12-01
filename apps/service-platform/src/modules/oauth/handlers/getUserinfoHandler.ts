import type { OperationResult } from "@fundusstack/server";
import { userinfoOf } from "../services/userinfoOf.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";

/**
 * `GET /auth/oauth/userinfo`: the claims about the user of the access token.
 */
export async function getUserinfoHandler(context: RequestContext): Promise<OperationResult> {
  return {
    status: 200,
    document: await userinfoOf(context),
    headers: { "cache-control": "no-store" },
  };
}
