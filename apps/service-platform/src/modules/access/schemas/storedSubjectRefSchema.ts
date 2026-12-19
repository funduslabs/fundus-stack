import { z } from "zod";

/**
 * A `SubjectRef` as SpiceDB stores it: its id may contain `/`, or be the
 * wildcard `*` that stands for every object of the type, such as `user:*`
 * in a role's permission. Only responses use it.
 *
 * @example "user:usr_1", "team:tea_1#member", "user:*"
 *
 * The OpenAPI component `StoredSubjectRef`.
 */
export const storedSubjectRefSchema = z
  .string()
  .regex(new RegExp("^[a-z0-9_/-]+:([A-Za-z0-9_/|=+-]+(#[a-z0-9_]+)?|\\*)$", "u"));
