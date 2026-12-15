import type { Relationship, SubjectReference } from "@fundusstack/authz";
import { parseObjectReference } from "./parseObjectReference.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";

/** `<type>:<id>#<relation>@<subject>`. */
const RELATIONSHIP_PATTERN = /^([^#@]+)#([a-z0-9_]+)@(.+)$/u;

/** A wildcard subject, `<type>:*`. */
const WILDCARD_PATTERN = /^([a-z0-9_/]+):\*$/u;

/**
 * Reads `<resource>#<relation>@<subject>`
 * (`notes/notebook:01900000-001e-7310-8000-000000000000#tenant@tenant:01900000-0001-7310-8000-000000000000`) into a relationship; fails
 * when it is not one. For steps that write or read SpiceDB directly, the
 * subject may be a wildcard (`user:*`), as the platform writes for its own
 * relations; a product's API calls cannot send one.
 */
export function parseRelationship(text: string): Relationship {
  const match = RELATIONSHIP_PATTERN.exec(text);
  if (match?.[1] === undefined || match[2] === undefined || match[3] === undefined) {
    throw new Error(`${text} is not <resource>#<relation>@<subject>.`);
  }
  return {
    resource: parseObjectReference(match[1], { pointer: "/relationship" }),
    relation: match[2],
    subject: parseStepSubject(match[3]),
  };
}

/** A subject reference, or a wildcard. */
function parseStepSubject(text: string): SubjectReference {
  const wildcard = WILDCARD_PATTERN.exec(text);
  if (wildcard?.[1] !== undefined) return { type: wildcard[1], id: "*" };
  return parseSubjectReference(text, { pointer: "/relationship" });
}
