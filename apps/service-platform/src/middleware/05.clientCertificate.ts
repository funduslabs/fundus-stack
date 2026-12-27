import { defineMiddleware } from "nitro";
import { clientCertificateMiddleware } from "../services/clientCertificateMiddleware.ts";

/**
 * Signs the proxy's certificate requests of a tenant with the tenant's
 * authority (see `clientCertificateMiddleware`).
 */
export default defineMiddleware(clientCertificateMiddleware);
