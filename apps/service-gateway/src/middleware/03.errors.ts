import { createErrorMiddleware } from "@fundusstack/server";
import { defineMiddleware } from "nitro";
import { readApplicationContext } from "../readApplicationContext.ts";

/** Hands the errors of the forwarding to the `errorHandler` without h3 printing expected ones as crashes. */
export default defineMiddleware(createErrorMiddleware({ applicationOf: readApplicationContext }));
