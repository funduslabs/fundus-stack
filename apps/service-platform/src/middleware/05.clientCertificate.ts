import { defineMiddleware } from "nitro";
import { clientCertificateMiddleware } from "../http/middlewares/clientCertificateMiddleware.ts";

/**
 * Signs the gateway's certificate requests of a tenant with the tenant's
 * authority (see `clientCertificateMiddleware`).
 */
export default defineMiddleware(clientCertificateMiddleware);
