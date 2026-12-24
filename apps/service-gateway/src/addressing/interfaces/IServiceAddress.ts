import type { z } from "zod";
import type { serviceAddressSchema } from "../schemas/serviceAddressSchema.ts";

/** The address of one service, which leads to its public operations alone (`serviceAddressSchema`). */
export interface IServiceAddress extends Readonly<z.infer<typeof serviceAddressSchema>> {}
