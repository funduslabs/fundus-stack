import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";

/** A secret a service needs from the secret store of the tenant, which an admin binds to it. */
export const secretSchema: z.ZodObject<
  {
    name: z.ZodString;
    description: z.ZodObject<
      {
        en: z.ZodString;
        de: z.ZodString;
      },
      z.core.$catchall<z.ZodString>
    >;
  },
  z.core.$strict
> = z.strictObject({
  /** Name by which the service asks for the secret, a valid name of an environment variable. */
  name: z
    .string()
    .max(128)
    .regex(/^[A-Z_][A-Z0-9_]*$/u, "must be a valid name of an environment variable."),
  /** What the service needs it for. */
  description: localizedTextSchema(200),
});
