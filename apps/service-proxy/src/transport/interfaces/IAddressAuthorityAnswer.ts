import type { z } from "zod";
import type { addressAuthorityAnswerSchema } from "../../schemas/addressAuthorityAnswerSchema.ts";

/** What `service-platform` answers about an address (`addressAuthorityAnswerSchema`). */
export type IAddressAuthorityAnswer = z.infer<typeof addressAuthorityAnswerSchema>;
