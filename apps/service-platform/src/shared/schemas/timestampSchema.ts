import { z } from "zod";

/**
 * An RFC 3339 date-time in UTC, ending in `Z` (policy 08 § 8.7 (2)); the
 * OpenAPI component `Timestamp`.
 */
export const timestampSchema = z.iso.datetime();
