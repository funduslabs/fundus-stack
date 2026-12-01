/** How long reading the JWKS may take, in milliseconds. */
const FETCH_TIMEOUT_MS = 5_000;

/**
 * Reads a JSON document with `fetch`, without following redirects; fails
 * on a status other than `200` and after five seconds.
 */
export async function fetchJsonDocument(url: URL): Promise<unknown> {
  const response = await fetch(url, {
    headers: { accept: "application/jwk-set+json, application/json" },
    redirect: "error",
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (response.status !== 200) throw new Error(`${url.href} answered ${response.status}.`);
  return response.json();
}
