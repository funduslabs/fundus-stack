import { FundusError } from "@fundusstack/core";
import type { ToOne } from "../../../generated/interfaces/ToOne.ts";

/**
 * The parent a team document names in `relationships.parent`: a team id,
 * `null` for a top-level team, or `undefined` when the document leaves it
 * out. Another resource type is `422`.
 */
export function parentIdOf(parent: ToOne | undefined): string | null | undefined {
  if (parent === undefined || parent.data === undefined) return undefined;
  if (parent.data === null) return null;
  if (parent.data.type !== "teams") {
    throw new FundusError("validation_failed", "The parent must be a team.", {
      status: 422,
      details: { source: { pointer: "/data/relationships/parent/data/type" } },
    });
  }
  return parent.data.id;
}
