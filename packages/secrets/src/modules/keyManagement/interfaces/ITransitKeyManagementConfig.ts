import type { z } from "zod";
import type { transitKeyManagementSchema } from "../schemas/transitKeyManagementSchema.ts";

/** A master key in the transit engine of OpenBao or HashiCorp Vault (`transitKeyManagementSchema`). */
export interface ITransitKeyManagementConfig extends Readonly<z.infer<typeof transitKeyManagementSchema>> {}
