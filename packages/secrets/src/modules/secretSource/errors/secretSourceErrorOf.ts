import { attempt, type IError } from "@fundusstack/platform-sdk/core";
import { z } from "zod";

const errorDocumentSchema = z.object({ errors: z.array(z.unknown()) });
const errorSchema = z.object({ code: z.unknown() });

/**
 * The error of a refused request to a secret source. Only the status, the
 * header `Retry-After` and the error codes `invalid_secret_path` and
 * `secret_not_found` of the answer are read: nothing else a source says
 * reaches a message or a log.
 *
 * @param response - The refused answer of the source; its body is read or cancelled.
 * @returns `invalid_secret_path`, `secret_not_found`, `secret_source_auth_failed`, `secret_source_unavailable` or `secret_source_rejected`.
 */
export async function secretSourceErrorOf(response: Response): Promise<IError> {
  const { status } = response;
  const cause = { status };
  if (status === 400 && (await hasCode(response, "invalid_secret_path"))) {
    return { code: "invalid_secret_path", detail: "The secret source cannot address this path." };
  }
  if (status === 404 && (await hasCode(response, "secret_not_found"))) {
    return { code: "secret_not_found", detail: "The secret source has nothing at this path." };
  }
  await attempt(() => response.body?.cancel());
  if (status === 401 || status === 403) {
    return { code: "secret_source_auth_failed", detail: "The secret source refused the platform.", cause };
  }
  if (status === 429) {
    return {
      code: "secret_source_unavailable",
      detail: "The secret source is rate limiting.",
      cause: retryCauseOf(response),
    };
  }
  if (status >= 500 || status < 400) {
    return { code: "secret_source_unavailable", detail: "The secret source could not answer.", cause };
  }
  return { code: "secret_source_rejected", detail: "The secret source rejected the request.", cause };
}

/** The status of a `429` and its `Retry-After` in seconds, when it names a number of them. */
function retryCauseOf(response: Response): { readonly status: number; readonly retryAfter?: number } {
  const retryAfter = Number(response.headers.get("retry-after") ?? Number.NaN);
  return Number.isInteger(retryAfter) && retryAfter >= 0
    ? { status: response.status, retryAfter }
    : { status: response.status };
}

/** Whether the JSON:API error document of an answer holds this code. */
async function hasCode(response: Response, code: string): Promise<boolean> {
  const read = await attempt((): Promise<unknown> => response.json());
  const document = errorDocumentSchema.safeParse(read.isOk ? read.value : undefined);
  return (
    document.success && document.data.errors.some((error) => errorSchema.safeParse(error).data?.code === code)
  );
}
