import { z } from "zod";
import { fileKeyManagementSchema } from "./fileKeyManagementSchema.ts";
import { transitKeyManagementSchema } from "./transitKeyManagementSchema.ts";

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
> = z
  .discriminatedUnion("type", [fileKeyManagementSchema, transitKeyManagementSchema])
  .superRefine((config, context) => {
    if (config.type === "file" && !Object.hasOwn(config.keys, config.active)) {
      context.addIssue({ code: "custom", path: ["active"], message: "Must be the id of one of the keys." });
    }
    if (config.type === "transit" && (config.token === undefined) === (config.tokenFile === undefined)) {
      context.addIssue({ code: "custom", path: ["token"], message: "Set either token or tokenFile." });
    }
  });
