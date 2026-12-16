import { defineMiddleware } from "nitro";
import { peerCertificateMiddleware } from "../http/middlewares/peerCertificateMiddleware.ts";

/**
 * Refuses every request without a client certificate of the internal
 * authority when the platform serves mutual TLS, before anything reads it
 * (see `peerCertificateMiddleware`).
 */
export default defineMiddleware(peerCertificateMiddleware);
