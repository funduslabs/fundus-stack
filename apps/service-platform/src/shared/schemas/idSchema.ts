import { z } from "zod";

/**
 * A prefixed, globally unique id (`createId`), e.g. `usr_…`; the OpenAPI
 * component `Id`.
 */
export const idSchema = z.string().regex(/^[a-z]{3}_[A-Za-z0-9]+$/u);
