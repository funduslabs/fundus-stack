import { FundusError } from "@funduslabs/core";

/**
 * The `filter[…]` parameters of a list: list values joined with commas,
 * which the platform matches as "any of", `null` written as `null`, and a
 * string (`search`) as it is unless it is blank. A list value that is blank (the platform
 * drops it, which may lift the filter) or holds a comma itself would change
 * the filter, so it is refused, and so is an empty list. Names are the
 * typed filter keys of each resource; one that is not a plain name is
 * refused too.
 */
export function filterQuery(filter: object | undefined): Record<string, string> {
  const query: Record<string, string> = {};
  for (const [name, value] of Object.entries(filter ?? {}) as [string, unknown][]) {
    if (!/^[A-Za-z]+$/u.test(name)) throw new FundusError("bad_request", `There is no filter ${name}.`);
    if (value === undefined) continue;
    if (typeof value === "string") {
      if (value.trim() === "") throw new FundusError("bad_request", `The filter ${name} is blank.`);
      query[`filter[${name}]`] = value;
      continue;
    }
    if (!Array.isArray(value) || value.length === 0) {
      throw new FundusError("bad_request", `The filter ${name} needs a list of at least one value.`);
    }
    query[`filter[${name}]`] = Array.from(value, (item: unknown) => filterItem(name, item)).join(",");
  }
  return query;
}

/** One value of a list filter; `null` as `null`. */
function filterItem(name: string, item: unknown): string {
  if (item === null) return "null";
  if (typeof item !== "string" || item.trim() === "" || item.includes(",")) {
    throw new FundusError(
      "bad_request",
      `The filter ${name} does not take the value ${JSON.stringify(item)}.`,
    );
  }
  return item;
}
