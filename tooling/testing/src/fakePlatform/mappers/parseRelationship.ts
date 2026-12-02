import type { Relationship } from "@funduslabs/authz";
import { parseObjectReference } from "./parseObjectReference.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";

/** `<type>:<id>#<relation>@<subject>`. */
const RELATIONSHIP_PATTERN = /^([^#@]+)#([a-z0-9_]+)@(.+)$/u;

/**
 * Reads `<resource>#<relation>@<subject>`
 * (`notes/notebook:nbk_1#tenant@tenant:ten_1`) into a relationship; fails
 * when it is not one.
 */
export function parseRelationship(text: string): Relationship {
  const match = RELATIONSHIP_PATTERN.exec(text);
  if (match?.[1] === undefined || match[2] === undefined || match[3] === undefined) {
    throw new Error(`${text} is not <resource>#<relation>@<subject>.`);
  }
  return {
    resource: parseObjectReference(match[1], "/relationship"),
    relation: match[2],
    subject: parseSubjectReference(match[3], "/relationship"),
  };
}
