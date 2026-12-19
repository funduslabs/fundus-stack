import type { z } from "zod";
import type { eventAudienceSchema } from "../schemas/eventAudienceSchema.ts";

/** One entry of an event's `audience`: a user, a team, the whole tenant, or whoever has a permission on a resource. */
export type IEventAudience = z.infer<typeof eventAudienceSchema>;
