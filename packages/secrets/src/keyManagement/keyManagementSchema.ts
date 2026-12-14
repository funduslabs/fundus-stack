import { z } from "zod";

const fileSchema = z.object({
  type: z.literal("file"),
  active: z.string().min(1),
  keys: z.record(z.string().regex(/^[A-Za-z0-9_-]{1,64}$/u), z.string().min(1)),
});

const transitSchema = z.object({
  type: z.literal("transit"),
  address: z.url({ protocol: /^https?$/u }),
  mount: z.string().min(1).default("transit"),
  key: z.string().min(1),
  token: z.string().min(1).optional(),
  tokenFile: z.string().min(1).optional(),
  namespace: z.string().min(1).optional(),
});

/**
 * zod schema of a key management section in `fundus.config.yaml`. It reads
 * no file and calls nothing; `createKeyManagement` does.
 *
 * ```yaml
 * keyManagement:
 *   type: file
 *   active: k1
 *   keys:
 *     k1: /run/secrets/master-key
 * ```
 */
export const keyManagementSchema: z.ZodDiscriminatedUnion<
  [
    z.ZodObject<{
      type: z.ZodLiteral<"file">;
      active: z.ZodString;
      keys: z.ZodRecord<z.ZodString, z.ZodString>;
    }>,
    z.ZodObject<{
      type: z.ZodLiteral<"transit">;
      address: z.ZodURL;
      mount: z.ZodDefault<z.ZodString>;
      key: z.ZodString;
      token: z.ZodOptional<z.ZodString>;
      tokenFile: z.ZodOptional<z.ZodString>;
      namespace: z.ZodOptional<z.ZodString>;
    }>,
  ],
  "type"
> = z.discriminatedUnion("type", [fileSchema, transitSchema]).superRefine((config, context) => {
  if (config.type === "file" && !Object.hasOwn(config.keys, config.active)) {
    context.addIssue({ code: "custom", path: ["active"], message: "Must be the id of one of the keys." });
  }
  if (config.type === "transit" && (config.token === undefined) === (config.tokenFile === undefined)) {
    context.addIssue({ code: "custom", path: ["token"], message: "Set either token or tokenFile." });
  }
});
