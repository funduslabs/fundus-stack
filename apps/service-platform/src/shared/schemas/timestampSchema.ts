import { z } from "zod";

/**
 * An ISO 8601 date-time with offset; the OpenAPI component `Timestamp`.
 */
export const timestampSchema = z.iso.datetime({ offset: true });
