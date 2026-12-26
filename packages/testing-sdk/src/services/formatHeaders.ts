/**
 * Headers as `name: value` lines.
 *
 * @param headers - The headers of a request or response, by name.
 * @returns One line per header, in the order given.
 */
export function formatHeaders(headers: Readonly<Record<string, string>>): readonly string[] {
  return Object.entries(headers).map(([name, value]) => `${name}: ${value}`);
}
