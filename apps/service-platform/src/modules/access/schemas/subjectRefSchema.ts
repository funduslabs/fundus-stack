import { z } from "zod";

/**
 * `<type>:<id>` or `<type>:<id>#<relation>`.
 *
 * @example "user:usr_1", "team:tea_1#member"
 *
 * The OpenAPI component `SubjectRef`.
 */
export const subjectRefSchema = z
  .string()
  .regex(new RegExp("^[a-z0-9_/-]+:[A-Za-z0-9_|=+-]+(#[a-z0-9_]+)?$", "u"));
