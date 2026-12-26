import { attempt, err, type IError, type IResult, isErrorCode, ok } from "@fundusstack/platform-sdk/core";
import { WAY_OUT_HEADERS } from "../constants/WAY_OUT_HEADERS.ts";

/**
 * What an answer of the way out says: the answer of the target, or the
 * gateway's refusal, which its `x-fundus-way-out-error` header marks.
 *
 * @param response - The answer of the gateway.
 * @param redirect - Whether a redirect of the target is returned or refused.
 * @returns The target's answer, or the refusal.
 */
export async function readWayOutAnswer(
  response: Response,
  redirect: "manual" | "error",
): Promise<IResult<Response, IError>> {
  const code = response.headers.get(WAY_OUT_HEADERS.error);
  if (code !== null) {
    const body = await attempt(async (): Promise<unknown> => response.json());
    return err({
      code: isErrorCode(code) ? code : "bad_gateway",
      detail: (body.isOk ? detailOf(body.value) : undefined) ?? "The way out refused the call.",
    });
  }
  if (redirect === "error" && response.status >= 300 && response.status < 400) {
    await response.body?.cancel();
    return err({ code: "upstream_redirect_refused", detail: "The target answered with a redirect." });
  }
  return ok(response);
}

/** The `detail` of the first error object of a JSON:API error document. */
function detailOf(document: unknown): string | undefined {
  if (typeof document !== "object" || document === null || !("errors" in document)) return undefined;
  const first: unknown = Array.isArray(document.errors) ? document.errors[0] : undefined;
  if (typeof first !== "object" || first === null || !("detail" in first)) return undefined;
  return typeof first.detail === "string" ? first.detail : undefined;
}
