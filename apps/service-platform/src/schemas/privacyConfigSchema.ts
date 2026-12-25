import { z } from "zod";

/** A web page, HTTPS or HTTP. */
const pageUrlSchema = z.url({ protocol: /^https?$/u });

/**
 * The privacy notice of the installation (`platform.privacy` of
 * `fundus.config.yaml`): where the mails and the sign-in link to, and who is
 * responsible. Without the section nothing names a privacy notice.
 */
export const privacyConfigSchema = z
  .object({
    /** The address of the privacy notice, by language. */
    noticeUrls: z.object({ en: pageUrlSchema, de: pageUrlSchema }),
    /**
     * Who is responsible for the personal data in demos, by language. Only
     * the mails of demos name it: for the data of another organization its
     * operator is not always the one responsible.
     */
    controller: z.object({ en: z.string().trim().min(1), de: z.string().trim().min(1) }),
    /** Where the notice is linked: only in `demos`, or in `all` mails and on every sign-in, those of operators too. */
    scope: z.enum(["demos", "all"]).default("demos"),
  })
  .optional();
