import { FundusError } from "@funduslabs/core";

/**
 * The `filter[…]` parameters of a list: list values joined with commas,
 * which the platform matches as "any of", `null` written as `null`, and a
 * string (`search`) as it is. A list value that is empty or holds a comma
 * itself would change the filter, so it is refused, and so is an empty
 * list, which would match nothing.
 */
export function filterQuery(filter: object | undefined): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [name, value] of Object.entries(filter ?? {}) as [string, unknown][]) {
    if (value === undefined) continue;
    if (typeof value === "string") {
      query[`filter[${name}]`] = value;
      continue;
    }
    if (!Array.isArray(value) || value.length === 0) {
      throw new FundusError("bad_request", `The filter ${name} needs a list of at least one value.`);
    }
    query[`filter[${name}]`] = value.map((item: unknown) => filterItem(name, item)).join(",");
  }
  return query;
}

/** One value of a list filter; `null` as `null`. */
function filterItem(name: string, item: unknown): string {
  if (item === null) return "null";
  if (typeof item !== "string" || item === "" || item.includes(",")) {
    throw new FundusError(
      "bad_request",
      `The filter ${name} does not take the value ${JSON.stringify(item)}.`,
    );
  }
  return item;
}
