import type { ScreenInput } from "../interfaces/ScreenInput.ts";

/**
 * The URL of a platform screen on the tenant origin (sign-in, consent)
 * with its query parameters.
 *
 * @param issuer - The issuer of the host's tenant, its origin.
 * @param input - The path and the query parameters.
 * @returns The URL.
 */
export function screenUrlOf(issuer: string, input: ScreenInput): string {
  const url = new URL(input.path, issuer);
  for (const [name, value] of Object.entries(input.parameters)) url.searchParams.set(name, value);
  return url.toString();
}
