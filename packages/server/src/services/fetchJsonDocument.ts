import { attempt, err, type IResult } from "@fundusstack/platform-sdk/core";

/** How long reading the JWKS may take, in milliseconds. */
const FETCH_TIMEOUT_MS = 5_000;

/**
 * Reads a JSON document with `fetch`, without following redirects.
 *
 * @param url - The address of the document.
 * @returns The parsed document, or why it could not be read: a status other
 *   than `200`, a timeout after five seconds, or no JSON.
 */
export async function fetchJsonDocument(url: URL): Promise<IResult<unknown, unknown>> {
  const response = await attempt(() =>
    fetch(url, {
      headers: { accept: "application/jwk-set+json, application/json" },
      redirect: "error",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    }),
  );
  if (!response.isOk) return response;
  if (response.value.status !== 200) return err(new Error(`${url.href} answered ${response.value.status}.`));
  return attempt(() => response.value.json());
}
