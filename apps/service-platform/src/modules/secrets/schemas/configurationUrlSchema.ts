import { z } from "zod";

/** Where people configure a source; a link, so only `https:`. */
export const configurationUrlSchema = z.url({ protocol: /^https$/u }).max(2048);
