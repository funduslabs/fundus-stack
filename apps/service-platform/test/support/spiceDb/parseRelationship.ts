import type { ParsedRelationship } from "./interfaces/ParsedRelationship.ts";

/** `type:id#relation@type:id`, the subject optionally with `#relation`. */
const RELATIONSHIP = /^([\w/-]+):([\w/-]+)#(\w+)@([\w/-]+):([\w/*-]+)(?:#(\w+))?$/u;

/**
 * Parses a relationship written like in SpiceDB, e.g.
 * `team:01900000-0022-7310-8000-000000000000#member@user:01900000-0000-7320-8000-000000000000`.
 */
export function parseRelationship(text: string): ParsedRelationship {
  const match = RELATIONSHIP.exec(text);
  if (match === null)
    throw new Error(
      `"${text}" is no relationship like team:01900000-0022-7310-8000-000000000000#member@user:01900000-0000-7320-8000-000000000000.`,
    );
  const [, resourceType, resourceId, relation, subjectType, subjectId, subjectRelation] =
    match as unknown as [string, string, string, string, string, string, string | undefined];
  return {
    resource: { type: resourceType, id: resourceId },
    relation,
    subject: {
      type: subjectType,
      id: subjectId,
      ...(subjectRelation === undefined ? {} : { relation: subjectRelation }),
    },
  };
}
