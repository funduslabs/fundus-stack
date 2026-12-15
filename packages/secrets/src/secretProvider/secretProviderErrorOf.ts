import { FundusError } from "@fundusstack/core";

/**
 * The error of a refused request. Only the status and the error code
 * `secret_not_found` of the answer are read: nothing else a provider says
 * reaches a message or a log.
 */
export async function secretProviderErrorOf(response: Response): Promise<FundusError> {
  const { status } = response;
  const details = { status };
  if (status === 404 && (await hasCode(response, "secret_not_found"))) {
    return new FundusError("secret_not_found", "The secret provider has no secret at this reference.", {
      status: 404,
    });
  }
  await response.body?.cancel().catch(() => undefined);
  if (status === 401 || status === 403) {
    return new FundusError("secret_provider_auth_failed", "The secret provider refused the service.", {
      status: 502,
      details,
    });
  }
  if (status === 429 || status >= 500 || status < 400) {
    return new FundusError("secret_provider_unavailable", "The secret provider could not answer.", {
      status: 503,
      details,
    });
  }
  return new FundusError("secret_provider_rejected", "The secret provider rejected the request.", {
    status: 502,
    details,
  });
}

/** Whether the JSON:API error document of an answer holds this code. */
async function hasCode(response: Response, code: string): Promise<boolean> {
  const body: unknown = await response.json().catch(() => undefined);
  const errors = (body as { errors?: unknown } | null | undefined)?.errors;
  return Array.isArray(errors) && errors.some((error: { code?: unknown } | null) => error?.code === code);
}
