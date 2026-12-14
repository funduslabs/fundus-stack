import { z } from "zod";
import { localizedTextSchema } from "./localizedTextSchema.ts";
import { nameSchema } from "./nameSchema.ts";
import { versionRangeSchema } from "./versionRangeSchema.ts";

/** A slot id: `<slug>.<view>.<place>`, e.g. `mcp-gateway.server_detail.tabs`. */
const SLOT_PATTERN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*\.[a-z][a-z0-9_]*\.[a-z][a-z0-9_]*$/u;

/** The plugin slots a product offers and fills (ADR G-0016 §7). */
export const slotsSchema: z.ZodObject<
  {
    offers: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            id: z.ZodString;
            description: z.ZodObject<
              {
                en: z.ZodString;
                de: z.ZodString;
              },
              z.core.$catchall<z.ZodString>
            >;
          },
          z.core.$strict
        >
      >
    >;
    fills: z.ZodDefault<
      z.ZodArray<
        z.ZodObject<
          {
            slot: z.ZodString;
            expose: z.ZodString;
            targetVersion: z.ZodOptional<z.ZodString>;
            label: z.ZodOptional<
              z.ZodObject<
                {
                  en: z.ZodString;
                  de: z.ZodString;
                },
                z.core.$catchall<z.ZodString>
              >
            >;
            order: z.ZodOptional<z.ZodInt>;
            permission: z.ZodOptional<z.ZodString>;
          },
          z.core.$strict
        >
      >
    >;
  },
  z.core.$strict
> = z.strictObject({
  /** Slots the product renders. */
  offers: z
    .array(
      z.strictObject({
        /** `<slug>.<view>.<place>` with the product's own slug. */
        id: z.string().regex(SLOT_PATTERN, "must be <slug>.<view>.<place>."),
        /** What the slot is for. */
        description: localizedTextSchema(200),
      }),
    )
    .default([]),
  /** What the product's remote renders into slots. */
  fills: z
    .array(
      z.strictObject({
        /** The slot, of this product, another product or the platform. */
        slot: z.string().regex(SLOT_PATTERN, "must be <slug>.<view>.<place>."),
        /** One of the remote's exposed modules, e.g. `./ServerAuditTab`; not `./routes`. */
        expose: z
          .string()
          .regex(/^\.\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*$/u, "must be an exposed module such as ./Name.")
          .refine((expose) => expose !== "./routes", "./routes is not a fill."),
        /** Versions of the slot's product (or the platform) the fill works with; required for others' slots. */
        targetVersion: versionRangeSchema.optional(),
        /** Label, e.g. of a tab. */
        label: localizedTextSchema(200).optional(),
        /** Position among the slot's fills, ascending. */
        order: z.int().min(-1000).max(1000).optional(),
        /** Declared permission the user needs; absent: `use`. */
        permission: nameSchema.optional(),
      }),
    )
    .default([]),
});
