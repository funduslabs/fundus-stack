/**
 * The attributes a `fields[<type>]` of the query keeps: all without one.
 */
export function fieldsetOf(
  query: URLSearchParams,
  type: string,
  attributes: Readonly<Record<string, string>>,
): Record<string, string> {
  const named = query.get(`fields[${type}]`)?.split(",");
  return Object.fromEntries(
    Object.entries(attributes).filter(([name]) => named === undefined || named.includes(name)),
  );
}
