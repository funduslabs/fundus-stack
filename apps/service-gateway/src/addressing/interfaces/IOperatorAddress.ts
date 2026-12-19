import type { z } from "zod";
import type { operatorAddressSchema } from "../schemas/operatorAddressSchema.ts";

/** The operator address: no tenant, only the operations for operators (`operatorAddressSchema`). */
export interface IOperatorAddress extends Readonly<z.infer<typeof operatorAddressSchema>> {}
