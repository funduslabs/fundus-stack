import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { issueProductCredential } from "../services/issueProductCredential.ts";

/**
 * `POST /auth/oauth/token`: issues tokens; for now product credentials
 * (client credentials grant).
 */
export const tokenHandler: OperationHandler<"token"> = async (context, input) => ({
  status: 200,
  document: await issueProductCredential(context, { body: input.body }),
  headers: { "cache-control": "no-store" },
});
