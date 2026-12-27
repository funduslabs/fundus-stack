import { z } from "zod";

/**
 * How the people of the tenants get help (`platform.support` of
 * `fundus.config.yaml`). Without a module that provides the help, every
 * "Support" of the user interface is this link.
 */
export const supportConfigSchema = z
  .object({
    /**
     * Where people ask for help: a web page, such as a ticket form or the link
     * of a Teams chat or channel, or a `mailto:` address. Without it, and
     * without a module that provides help, the user interface offers none.
     */
    contactUrl: z.url({ protocol: /^(?:https?|mailto)$/u }).optional(),
  })
  .prefault({});
