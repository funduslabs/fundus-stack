import { z } from "zod";

/** The operators of the installation: email addresses that sign in on the operator address (ADR G-0012 §1.5). */
export const operatorsConfigSchema = z
  .array(z.email())
  .default([])
  .transform((addresses) => addresses.map((address) => address.toLowerCase()));
