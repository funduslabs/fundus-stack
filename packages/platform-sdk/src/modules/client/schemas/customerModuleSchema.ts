import { z } from "zod";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";

/** zod schema of a `customer-modules` resource: its attributes with `id`. */
export const customerModuleSchema: z.ZodType<ICustomerModule> = z.object({
  id: z.string(),
  slug: z.string().exactOptional(),
  name: z.string().exactOptional(),
  description: z.string().exactOptional(),
  url: z.string().exactOptional(),
  status: z.enum(["active", "disabled"]).exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
