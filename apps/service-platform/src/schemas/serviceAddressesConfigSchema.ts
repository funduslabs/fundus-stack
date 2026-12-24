import { z } from "zod";
import { serviceAddressConfigSchema } from "./serviceAddressConfigSchema.ts";

/** The services with a public address of their own, each address and each service once. */
export const serviceAddressesConfigSchema = z
  .array(serviceAddressConfigSchema)
  .default([])
  .refine(
    (addresses) => new Set(addresses.map(({ slug }) => slug)).size === addresses.length,
    "Every slug may appear once in serviceAddresses.",
  )
  .refine(
    (addresses) => new Set(addresses.map(({ host }) => host)).size === addresses.length,
    "Every host may appear once in serviceAddresses.",
  );
