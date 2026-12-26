import type { IRelationship, ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { parseObjectReference } from "./parseObjectReference.ts";
import { parseSubjectReference } from "./parseSubjectReference.ts";
import type { IFakeError } from "../interfaces/IFakeError.ts";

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
 *
 * @param text - The relationship as a step writes it.
 * @returns The relationship, or `invalid_request` when the text is not one.
 */
export function parseRelationship(text: string): IResult<IRelationship, IFakeError> {
  const match = RELATIONSHIP_PATTERN.exec(text);
  if (match?.[1] === undefined || match[2] === undefined || match[3] === undefined) {
    return err({ code: "invalid_request", detail: `${text} is not <resource>#<relation>@<subject>.` });
  }
  const resource = parseObjectReference(match[1], { pointer: "/relationship" });
  if (!resource.isOk) return resource;
  const subject = parseStepSubject(match[3]);
  if (!subject.isOk) return subject;
  return ok({ resource: resource.value, relation: match[2], subject: subject.value });
}

/** A subject reference, or a wildcard. */
function parseStepSubject(text: string): IResult<ISubjectReference, IFakeError> {
  const wildcard = WILDCARD_PATTERN.exec(text);
  if (wildcard?.[1] !== undefined) return ok({ type: wildcard[1], id: "*" });
  return parseSubjectReference(text, { pointer: "/relationship" });
}
