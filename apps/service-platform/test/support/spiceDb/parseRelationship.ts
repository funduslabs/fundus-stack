import type { ParsedRelationship } from "./interfaces/ParsedRelationship.ts";

/** `type:id#relation@type:id`, the subject optionally with `#relation`. */
const RELATIONSHIP = /^([\w/]+):([\w-]+)#(\w+)@([\w/]+):([\w*-]+)(?:#(\w+))?$/u;

/**
 * Parses a relationship written like in SpiceDB, e.g.
 * `team:tem_1#member@user:usr_2`.
 */
export function parseRelationship(text: string): ParsedRelationship {
  const match = RELATIONSHIP.exec(text);
  if (match === null) throw new Error(`"${text}" is no relationship like team:tem_1#member@user:usr_2.`);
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
