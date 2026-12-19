import { attempt, type IError } from "@fundusstack/core";
import { z } from "zod";

const errorDocumentSchema = z.object({ errors: z.array(z.unknown()) });
const errorSchema = z.object({ code: z.unknown() });

/**
 * The error of a refused request. Only the status and the error code
 * `secret_not_found` of the answer are read: nothing else a provider says
 * reaches a message or a log.
 *
 * @param response - The refused answer of the provider; its body is read or cancelled.
 * @returns `secret_not_found`, `secret_provider_auth_failed`, `secret_provider_unavailable` or `secret_provider_rejected`.
 */
export async function secretProviderErrorOf(response: Response): Promise<IError> {
  const { status } = response;
  const cause = { status };
  if (status === 404 && (await hasCode(response, "secret_not_found"))) {
    return { code: "secret_not_found", detail: "The secret provider has no secret at this reference." };
  }
  await attempt(() => response.body?.cancel());
  if (status === 401 || status === 403) {
    return { code: "secret_provider_auth_failed", detail: "The secret provider refused the service.", cause };
  }
  if (status === 429 || status >= 500 || status < 400) {
    return { code: "secret_provider_unavailable", detail: "The secret provider could not answer.", cause };
  }
  return { code: "secret_provider_rejected", detail: "The secret provider rejected the request.", cause };
}

/** Whether the JSON:API error document of an answer holds this code. */
async function hasCode(response: Response, code: string): Promise<boolean> {
  const read = await attempt((): Promise<unknown> => response.json());
  const document = errorDocumentSchema.safeParse(read.isOk ? read.value : undefined);
  return (
    document.success && document.data.errors.some((error) => errorSchema.safeParse(error).data?.code === code)
  );
}
