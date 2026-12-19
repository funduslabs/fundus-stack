import type { z } from "zod";
import type { listInvitationsQuerySchema } from "../schemas/listInvitationsQuerySchema.ts";

/**
 * The validated query parameters of `listInvitations`.
 */
export type IListInvitationsQuery = z.infer<typeof listInvitationsQuerySchema>;
