import { defineMiddleware } from "nitro";
import { requestDeadlineMiddleware } from "../services/requestDeadlineMiddleware.ts";

/**
 * Cuts off a request that does not arrive in time, before anything reads its
 * credential (see `requestDeadlineMiddleware`).
 */
export default defineMiddleware(requestDeadlineMiddleware);
