import { z } from "zod";

/** The operators of the installation: email addresses that sign in on the operator address. */
export const operatorsConfigSchema = z
  .array(z.email())
  .default([])
  .transform((addresses) => addresses.map((address) => address.toLowerCase()));
