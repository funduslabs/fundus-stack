/** The secret the sample product verifies the platform's webhook deliveries with. */
export const sampleWebhookSecret: string = `whsec_${Buffer.from("sample-product-webhook-secret").toString("base64")}`;
