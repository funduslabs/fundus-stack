import type { ISpiceDbErrorAnswer } from "../interfaces/ISpiceDbErrorAnswer.ts";
import { parseSpiceDbJson } from "./parseSpiceDbJson.ts";

/**
 * What SpiceDB refused, from the body of its error answer, in a form that
 * may be logged: the reason SpiceDB names, then, when it names them, the
 * operation and the definition with its relation, e.g.
 * `ERROR_REASON_SCHEMA_TYPE_ERROR delete_relation role#notes_use`. The
 * message and the relationship are left out, since they hold ids.
 *
 * @param body - The body of the answer.
 * @returns The code, or `undefined` when the answer names no reason.
 */
export function spiceDbErrorCodeOf(body: string): string | undefined {
  const answer = parseSpiceDbJson<ISpiceDbErrorAnswer | null>(body);
  const info = answer.isOk ? answer.value?.details?.find((detail) => detail.reason !== undefined) : undefined;
  if (info?.reason === undefined) return undefined;
  const metadata = info.metadata ?? {};
  const definition = metadata["resource_type"] ?? metadata["definition_name"];
  const relation = metadata["relation"] ?? metadata["relation_or_permission_name"];
  const name = [definition, relation].filter((part) => part !== undefined).join("#");
  return [info.reason, metadata["operation"] ?? "", name].filter((part) => part !== "").join(" ");
}
