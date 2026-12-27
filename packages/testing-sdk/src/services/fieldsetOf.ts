/**
 * The attributes a `fields[<type>]` of the query keeps: all without one.
 *
 * @param query - The query of the request, which may name a sparse fieldset.
 * @param type - The resource type whose `fields[<type>]` applies.
 * @param attributes - All attributes of the resource, by name.
 * @returns The attributes the fieldset names, or all of them.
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
