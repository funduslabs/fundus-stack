import { listAuthorizedResourcesQuerySchema } from "./listAuthorizedResourcesQuerySchema.ts";
import { subjectRefSchema } from "./subjectRefSchema.ts";

/**
 * Query parameters of `listSubjectResources` (GET /authz/subject-resources).
 */
export const listSubjectResourcesQuerySchema = listAuthorizedResourcesQuerySchema
  .omit({ "fields[resources]": true })
  .extend({
    "filter[subject]": subjectRefSchema,
    "fields[subject-resources]": listAuthorizedResourcesQuerySchema.shape["fields[resources]"],
  });
