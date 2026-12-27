import type { z } from "zod";
import type { addressAuthorityAnswerSchema } from "../../schemas/addressAuthorityAnswerSchema.ts";

/** What `service-platform` answers about an address (`addressAuthorityAnswerSchema`). */
export interface IAddressAuthorityAnswer extends Readonly<z.infer<typeof addressAuthorityAnswerSchema>> {}
