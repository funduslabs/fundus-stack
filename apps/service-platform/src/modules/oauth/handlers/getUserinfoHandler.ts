import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { userinfoOf } from "../services/userinfoOf.ts";

/**
 * `GET /auth/oauth/userinfo`: the claims about the user of the access token.
 */
export const getUserinfoHandler: OperationHandler<"getUserinfo"> = async (context) => ({
  status: 200,
  document: await userinfoOf(context),
  headers: { "cache-control": "no-store" },
});
