import { secretUriSchema } from "@fundusstack/server-sdk/secrets";
import { z } from "zod";
import { secretNameSchema } from "./secretNameSchema.ts";
import { secretObjectSchema } from "./secretObjectSchema.ts";

/** The OpenAPI component `SecretBindingsCreateDocument`. */
export const secretBindingsCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-bindings"),
    attributes: z
      .strictObject({
        reference: z
          .string()
          .max(700)
          .refine((value) => secretUriSchema.safeParse(value).success, {
            message: "Use secret://<folder>/<NAME>.",
          }),
        object: secretObjectSchema.optional(),
        declaredName: secretNameSchema.optional(),
      })
      .refine((attributes) => attributes.object === undefined || attributes.declaredName === undefined, {
        message: "A binding is for an object or for a declared secret, not both.",
        path: ["declaredName"],
      }),
    relationships: z
      .strictObject({
        consumer: z.strictObject({
          data: z.strictObject({ type: z.literal("service-accounts"), id: z.string().min(1).max(100) }),
        }),
      })
      .optional(),
  }),
});
