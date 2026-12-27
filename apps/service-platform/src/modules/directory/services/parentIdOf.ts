import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IToOne } from "../../../interfaces/IToOne.ts";

/**
 * The parent a team document names in `relationships.parent`: a team id,
 * `null` for a top-level team, or `undefined` when the document leaves it
 * out. Another resource type is `422`.
 *
 * @param parent - The `parent` relationship of the document.
 * @returns The parent's id, `null` or `undefined`, or the `422`.
 */
export function parentIdOf(parent: IToOne | undefined): IResult<string | null | undefined, IRequestError> {
  if (parent === undefined || parent.data === undefined) return ok(undefined);
  if (parent.data === null) return ok(null);
  if (parent.data.type !== "teams") {
    return err({
      code: "validation_failed",
      detail: "The parent must be a team.",
      source: { pointer: "/data/relationships/parent/data/type" },
    });
  }
  return ok(parent.data.id);
}
