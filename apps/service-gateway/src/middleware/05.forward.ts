import { defineMiddleware } from "nitro";
import { forwardMiddleware } from "../forwarding/forwardMiddleware.ts";

/**
 * The forwarding of every request except the gateway's own `/health/*` and
 * `/version`, which the file routes answer.
 */
export default defineMiddleware(forwardMiddleware);
