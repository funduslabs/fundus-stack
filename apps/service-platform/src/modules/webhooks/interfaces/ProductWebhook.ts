import type { ProductConfig } from "../../../shared/products/index.ts";

/**
 * One webhook subscriber of a product in `fundus.config.yaml`: URL, event
 * types and signing secret.
 */
export type ProductWebhook = ProductConfig["webhooks"][number];
