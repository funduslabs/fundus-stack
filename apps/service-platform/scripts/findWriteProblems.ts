import {
  type Components,
  type MaybeReference,
  readsList,
  type ReadOfOperation,
  resolve,
} from "./findReadProblems.ts";

/** The parts of a `PATCH` or `DELETE` that say how it guards against lost updates. */
export interface WriteOfOperation {
  /** The parameters, inline or by reference. */
  parameters?: readonly MaybeReference[];
  /** The responses by status, inline or by reference. */
  responses?: Readonly<Record<string, MaybeReference>>;
  /** `true` on a `DELETE` that ends access (policy 08 § 8.5 (7)). */
  "x-fundus-ends-access"?: unknown;
}

/** What the write check reads of one operation. */
export interface WriteInput {
  /** The path of the operation. */
  readonly path: string;
  /** The method, lower-case. */
  readonly method: string;
  /** The operation. */
  readonly operation: WriteOfOperation;
  /** The `GET` of the same path, if there is one. */
  readonly read: ReadOfOperation | undefined;
}

/**
 * Whether a `PATCH` or `DELETE` changes a single resource: its path ends
 * in a parameter, or the `GET` of the same path reads one resource (such as
 * `/auth/me`). A `DELETE` of a collection or of relationship linkage is not.
 */
function changesSingleResource(input: WriteInput, components: Components): boolean {
  if (input.path.endsWith("}")) return true;
  return input.read !== undefined && readsList(input.read, components) === false;
}

/**
 * The problems of one operation with policy 08 § 8.10 (4) and § 8.5 (7):
 * a `PATCH` or `DELETE` of a single resource requires `If-Match` and
 * documents `412`, unless it is a `DELETE` that ends access and declares
 * `x-fundus-ends-access: true`; such a `DELETE` accepts `If-Match` without
 * requiring it, documents `412` and no `428`. No other operation declares
 * `x-fundus-ends-access`. The exception is recognised by the extension
 * alone, never by the name or path of an operation.
 */
export function findWriteProblems(input: WriteInput, components: Components): string[] {
  const { method, operation } = input;
  const marker = operation["x-fundus-ends-access"];
  const writes = method === "patch" || method === "delete";
  const single = writes && changesSingleResource(input, components);
  if (marker !== undefined) {
    if (marker !== true) return ["has x-fundus-ends-access other than true."];
    if (method !== "delete" || !single) {
      return ["declares x-fundus-ends-access but is no DELETE of a single resource (policy 08 § 8.5 (7))."];
    }
  }
  if (!single) return [];
  const ifMatch = (operation.parameters ?? [])
    .map((parameter) => resolve(parameter, components))
    .find((parameter) => parameter?.["in"] === "header" && parameter["name"] === "If-Match");
  const responses = operation.responses ?? {};
  const problems: string[] = [];
  if (responses["412"] === undefined) problems.push("documents no 412 (policy 08 § 8.10 (4)).");
  if (marker === true) {
    if (ifMatch === undefined)
      problems.push("ends access but does not accept If-Match (policy 08 § 8.10 (4)).");
    else if (ifMatch["required"] === true)
      problems.push("ends access but requires If-Match (policy 08 § 8.10 (4)).");
    if (responses["428"] !== undefined)
      problems.push("ends access but documents 428 (policy 08 § 8.10 (4)).");
  } else if (ifMatch?.["required"] !== true) {
    problems.push("changes a single resource without requiring If-Match (policy 08 § 8.10 (4)).");
  }
  return problems;
}
