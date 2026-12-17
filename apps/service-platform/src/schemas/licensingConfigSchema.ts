import { z } from "zod";

/** Removed: products are enabled per tenant, not licensed. */
export const licensingConfigSchema = z
  .never({
    error:
      "platform.licensing is gone: products have no licenses, plans or retention. A product is enabled or not for each tenant; a self-hosted platform enables every installed product at each start.",
  })
  .optional();
