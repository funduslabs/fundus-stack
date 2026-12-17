import { segment } from "../../../services/segment.ts";
import type { IAccessRelationship } from "../interfaces/IAccessRelationship.ts";

/**
 * The path of a subject's roles or permissions below the organisation API.
 *
 * @param relationship The subject and the kind.
 * @returns `/<type>/<id>/relationships/<kind>`.
 */
export function accessPathOf({ subject, kind }: IAccessRelationship): string {
  return `/${subject.type}/${segment(subject.id)}/relationships/${kind}`;
}
