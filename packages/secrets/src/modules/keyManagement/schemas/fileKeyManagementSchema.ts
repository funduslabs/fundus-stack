import { z } from "zod";

/** zod schema of a master key in files, such as a mounted Kubernetes secret. */
export const fileKeyManagementSchema: z.ZodObject<{
  type: z.ZodLiteral<"file">;
  active: z.ZodString;
  keys: z.ZodRecord<z.ZodString, z.ZodString>;
}> = z.object({
  /** Discriminator. */
  type: z.literal("file"),
  /** Id of the master key new data keys are wrapped with; one of `keys`. */
  active: z.string().min(1),
  /** The path of every master key file by id; a file holds the base64 of 32 bytes. */
  keys: z.record(z.string().regex(/^[A-Za-z0-9_-]{1,64}$/u), z.string().min(1)),
});
