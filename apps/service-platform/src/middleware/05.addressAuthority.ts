import { defineMiddleware } from "nitro";
import { addressAuthorityMiddleware } from "../services/addressAuthorityMiddleware.ts";

/**
 * Tells the gateway which certificate authority a service registered for an
 * address of a tenant (see `addressAuthorityMiddleware`).
 */
export default defineMiddleware(addressAuthorityMiddleware);
