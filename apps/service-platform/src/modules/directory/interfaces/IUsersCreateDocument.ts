import type { z } from "zod";
import type { usersCreateDocumentSchema } from "../schemas/usersCreateDocumentSchema.ts";

/**
 * The OpenAPI component `UsersCreateDocument`, as its zod schema outputs it.
 */
export type IUsersCreateDocument = z.infer<typeof usersCreateDocumentSchema>;
