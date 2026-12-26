import { isUuid } from "@fundusstack/platform-sdk/core";
import { customType } from "drizzle-orm/pg-core";

/** The nil UUID, which names nothing. */
const NO_ID = "00000000-0000-0000-0000-000000000000";

/**
 * A `uuid` column for the id of a resource. A value that is not a UUID (from
 * a query parameter, a request body, `client_id` or a cursor) is sent as the
 * nil UUID, so it matches no row, like any other unknown id, instead of
 * failing the statement.
 */
export const uuidColumn = customType<{ data: string }>({
  dataType: () => "uuid",
  toDriver: (value) => (isUuid(value) ? value : NO_ID),
});
