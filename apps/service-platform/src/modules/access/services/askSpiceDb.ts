import { isSpiceDbInvalidArgument } from "../../../shared/clients/spicedb/index.ts";
import { invalidRequestError } from "./invalidRequestError.ts";

/**
 * Runs a SpiceDB question of the authorisation API; a question SpiceDB
 * refuses as invalid (unknown type, permission or relation) is the
 * caller's `400` `invalid_request`.
 */
export async function askSpiceDb<TAnswer>(question: () => Promise<TAnswer>): Promise<TAnswer> {
  try {
    return await question();
  } catch (error) {
    if (isSpiceDbInvalidArgument(error)) {
      throw invalidRequestError("The schema has no such resource type, permission or relation.");
    }
    throw error;
  }
}
