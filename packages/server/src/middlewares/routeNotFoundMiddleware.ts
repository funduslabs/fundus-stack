import { FundusError } from "@fundusstack/core";
import type { NextHandler } from "../interfaces/NextHandler.ts";
import type { ServerRequestContext } from "../interfaces/ServerRequestContext.ts";

/**
 * Answers requests that match no operation before tenant resolution and
 * authentication run: `404` `not_found` for an unknown path, `405`
 * `method_not_allowed` with `Allow` for a known path with another method.
 */
export async function routeNotFoundMiddleware<TContext extends ServerRequestContext>(
  context: TContext,
  next: NextHandler<TContext>,
): Promise<Response> {
  const match = context.routeMatch;
  if (match.kind === "matched") return next(context);
  if (match.kind === "methodNotAllowed") {
    const allow = match.allowedMethods.join(", ");
    throw new FundusError(
      "method_not_allowed",
      `${context.request.method} is not allowed here; use ${allow}.`,
      {
        status: 405,
        details: { headers: { allow } },
      },
    );
  }
  throw new FundusError("not_found", `No operation has the path ${context.url.pathname}.`, { status: 404 });
}
