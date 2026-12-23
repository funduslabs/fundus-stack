/**
 * The headers of a request by their lower-case names, as `receiveMail` and
 * `verifyMailServiceRequest` read them.
 *
 * @param headers - The headers of the request.
 * @returns Every header by its lower-case name.
 */
export function headersOf(headers: Headers): Record<string, string> {
  return Object.fromEntries([...headers].map(([name, value]) => [name.toLowerCase(), value]));
}
