import type { z } from "zod";
import type { secretRightSchema } from "../schemas/secretRightSchema.ts";

/** A right on a folder of the secret store. */
export type ISecretRight = z.infer<typeof secretRightSchema>;
