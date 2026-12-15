import { handOverErrors } from "@fundusstack/server";
import { defineMiddleware } from "nitro";

/** Hands the errors of the forwarding to the `errorHandler` without h3 printing expected ones as crashes. */
export default defineMiddleware(handOverErrors);
