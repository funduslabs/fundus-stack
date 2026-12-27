import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { IApiError } from "../interfaces/IApiError.ts";
import { badRequest } from "../errors/badRequest.ts";

/**
 * The `filter[…]` parameters of a list: list values joined with commas,
 * which the service matches as "any of", `null` written as `null`, and a
 * string (`search`) as it is unless it is blank. A list value that is blank
 * (the service drops it, which may lift the filter) or holds a comma itself
 * would change the filter, so it is refused, and so is an empty list.
 * Names are the typed filter keys of each resource; one that is not a
 * plain name is refused too.
 *
 * @param filter - The typed filter of a list.
 * @returns The query parameters, or `bad_request` (`400`) for a refused filter.
 */
export function filterQuery(filter: object | undefined): IResult<Record<string, string>, IApiError> {
  const query: Record<string, string> = {};
  const entries: [string, unknown][] = Object.entries(filter ?? {});
  for (const [name, value] of entries) {
    const parameter = filterParameter(name, value);
    if (!parameter.isOk) return parameter;
    if (parameter.value !== undefined) query[`filter[${name}]`] = parameter.value;
  }
  return ok(query);
}

/** The value of one `filter[name]` parameter; `undefined` for a filter that is not set. */
function filterParameter(name: string, value: unknown): IResult<string | undefined, IApiError> {
  if (!/^[A-Za-z]+$/u.test(name)) return err(badRequest(`There is no filter ${name}.`));
  if (value === undefined) return ok(undefined);
  if (typeof value === "string") {
    return value.trim() === "" ? err(badRequest(`The filter ${name} is blank.`)) : ok(value);
  }
  if (!Array.isArray(value) || value.length === 0) {
    return err(badRequest(`The filter ${name} needs a list of at least one value.`));
  }
  return listParameter(name, value);
}

/** The value of a `filter[name]` parameter of a list, joined with commas. */
function listParameter(name: string, value: readonly unknown[]): IResult<string, IApiError> {
  // Array.from turns the holes of a sparse array into undefined, which is refused.
  const texts: string[] = [];
  for (const item of Array.from<unknown>(value)) {
    if (item === null) {
      texts.push("null");
    } else if (typeof item !== "string" || item.trim() === "" || item.includes(",")) {
      return err(badRequest(`The filter ${name} does not take the value ${JSON.stringify(item)}.`));
    } else texts.push(item);
  }
  return ok(texts.join(","));
}
