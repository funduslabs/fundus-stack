import { createMailServiceClient } from "@fundusstack/server-sdk/mail";
import { z } from "zod";

/**
 * The one mail service of the installation (`System mails`), which the
 * platform hands every system mail to through its queue: its URL, HTTPS or
 * HTTP to an address inside the installation, and the secret the platform
 * signs with. Checked as `createMailServiceClient` of `@fundusstack/server-sdk/mail`
 * checks it.
 */
export const mailServiceConfigSchema = z
  .object({
    /** The URL of the mail service that `/mails` and `/status` are appended to. */
    url: z.string().min(1),
    /** Signing secret, `whsec_<base64>` of at least 24 bytes; a reference such as `${env:NAME}`. */
    secret: z.string().min(1),
  })
  .superRefine((service, context) => {
    const client = createMailServiceClient({ url: service.url, secret: service.secret });
    if (!client.isOk) context.addIssue({ code: "custom", message: client.error.detail });
  });
