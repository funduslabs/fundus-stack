import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IListParameter } from "../interfaces/IListParameter.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { ISortField } from "../interfaces/ISortField.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `sort=name,-createdAt` into sort fields; `-` means descending. A
 * field the operation does not declare is a `400`.
 *
 * @param input - The `sort` values of the query and the fields the operation declares.
 * @returns The sort fields in order, or `invalid_request` (`400`) for an undeclared field.
 */
export function parseSort(input: IListParameter): IResult<ISortField[], IRequestError> {
  if (input.value === undefined) return ok([]);
  const fields = splitList(input.value).map((part): ISortField =>
    part.startsWith("-")
      ? { field: part.slice(1), direction: "descending" }
      : { field: part, direction: "ascending" },
  );
  const declared = rejectUndeclared(
    "sort",
    fields.map((sortField) => sortField.field),
    input.allowed,
  );
  return declared.isOk ? ok(fields) : declared;
}
