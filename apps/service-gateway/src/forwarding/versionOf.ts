/** `/api/<slug>/v<N>`: the major version of an API, which names its OpenAPI document. */
const API_VERSION = /^\/api\/[^/]+\/(v[1-9]\d?)(?:\/|$)/u;

/**
 * The major version of the API a path names, `v1` when it names none.
 *
 * @param path - The path of the request, such as `/api/<slug>/v2/…`.
 * @returns The version, such as `v2`.
 */
export function versionOf(path: string): string {
  return API_VERSION.exec(path)?.[1] ?? "v1";
}
