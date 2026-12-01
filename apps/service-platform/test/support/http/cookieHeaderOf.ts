import type { TestClient } from "../interfaces/TestClient.ts";

/**
 * The `Cookie` header a client sends to a host; `undefined` without cookies.
 */
export function cookieHeaderOf(client: TestClient, host: string): string | undefined {
  const jar = client.cookies.get(host);
  if (jar === undefined || jar.size === 0) return undefined;
  return [...jar].map(([name, value]) => `${name}=${encodeURIComponent(value)}`).join("; ");
}
