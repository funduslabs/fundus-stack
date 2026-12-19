import { z } from "zod";
import type { ICustomerService } from "../interfaces/ICustomerService.ts";

/**
 * zod schema of a `customer-services` resource: its attributes with `id`;
 * `serviceAccountId` comes from its relationships.
 */
export const customerServiceSchema: z.ZodType<Omit<ICustomerService, "serviceAccountId">> = z.object({
  id: z.string(),
  slug: z.string().exactOptional(),
  name: z.string().exactOptional(),
  url: z.string().exactOptional(),
  certificateAuthority: z.string().exactOptional(),
  status: z.enum(["active", "disabled"]).exactOptional(),
  createdAt: z.string().exactOptional(),
  updatedAt: z.string().exactOptional(),
});
