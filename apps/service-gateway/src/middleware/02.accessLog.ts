import { defineMiddleware } from "nitro";
import { accessLogMiddleware } from "../accessLog/accessLogMiddleware.ts";

/** The access log of the installation: one entry per request with method, path template, status and duration. */
export default defineMiddleware(accessLogMiddleware);
