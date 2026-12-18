import { type IResult, ok } from "@fundusstack/core";
import type { ListParameterInput } from "../interfaces/ListParameterInput.ts";
import type { RequestError } from "../interfaces/RequestError.ts";
import type { SortField } from "../interfaces/SortField.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `sort=name,-createdAt` into sort fields; `-` means descending. A
 * field the operation does not declare is a `400`.
 */
export function parseSort(input: ListParameterInput): IResult<SortField[], RequestError> {
  if (input.value === undefined) return ok([]);
  const fields = splitList(input.value).map((part): SortField =>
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
