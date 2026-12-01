import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { authorize } from "../services/authorize.ts";

/**
 * `GET /auth/oauth/authorize`: redirects the browser to the sign-in or
 * consent screen, or back to the application with a code or an error.
 */
export const authorizeHandler: OperationHandler<"authorize"> = async (context, input) => ({
  status: 302,
  headers: { location: await authorize(context, input.query), "cache-control": "no-store" },
});
