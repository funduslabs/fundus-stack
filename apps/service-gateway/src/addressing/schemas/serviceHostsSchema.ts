import { z } from "zod";

/** The answer of the platform's lookup `service-addresses`: the host of every public address of a service. */
export const serviceHostsSchema: z.ZodObject<{ hosts: z.ZodArray<z.ZodString> }> = z.object({
  hosts: z.array(z.string()),
});
