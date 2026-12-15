import { FundusError } from "@fundusstack/core";

/**
 * Awaits a request of the `openapi-fetch` client and turns an answer that
 * is not JSON (an HTML page of a proxy, say) into `FundusError` `internal`
 * (`502`) instead of a bare `SyntaxError`.
 */
export async function answerOf<TAnswer>(service: string, request: Promise<TAnswer>): Promise<TAnswer> {
  try {
    return await request;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new FundusError("internal", `The ${service} answered with a body that is not JSON.`, {
      status: 502,
      cause: error,
    });
  }
}
