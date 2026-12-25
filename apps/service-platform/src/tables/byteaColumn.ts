import { customType } from "drizzle-orm/pg-core";

/** A `bytea` column for the bytes of a small file, which Drizzle has no column type for. */
export const byteaColumn = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "bytea",
});
