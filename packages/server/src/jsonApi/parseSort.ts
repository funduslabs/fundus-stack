import type { ListParameterInput } from "./interfaces/ListParameterInput.ts";
import type { SortField } from "./interfaces/SortField.ts";
import { rejectUndeclared } from "./rejectUndeclared.ts";
import { splitList } from "./splitList.ts";

/**
 * Parses `sort=name,-createdAt` into sort fields; `-` means descending. A
 * field the operation does not declare is a `400`.
 */
export function parseSort(input: ListParameterInput): SortField[] {
  if (input.value === undefined) return [];
  const fields = splitList(input.value).map((part): SortField =>
    part.startsWith("-")
      ? { field: part.slice(1), direction: "descending" }
      : { field: part, direction: "ascending" },
  );
  rejectUndeclared(
    "sort",
    fields.map((sortField) => sortField.field),
    input.allowed,
  );
  return fields;
}
