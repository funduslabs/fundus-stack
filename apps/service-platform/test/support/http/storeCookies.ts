import type { TestClient } from "../interfaces/TestClient.ts";

/**
 * Keeps the cookies a response set for its host, like a browser: a cookie
 * with `Max-Age=0` or an empty value is removed. Paths are ignored.
 */
export function storeCookies(client: TestClient, host: string, setCookies: readonly string[]): void {
  const jar = client.cookies.get(host) ?? new Map<string, string>();
  for (const setCookie of setCookies) {
    const [pair = "", ...attributes] = setCookie.split(";").map((part) => part.trim());
    const separator = pair.indexOf("=");
    const name = pair.slice(0, separator);
    const value = decodeURIComponent(pair.slice(separator + 1));
    const cleared = value === "" || attributes.some((attribute) => attribute.toLowerCase() === "max-age=0");
    if (cleared) jar.delete(name);
    else jar.set(name, value);
  }
  client.cookies.set(host, jar);
}
