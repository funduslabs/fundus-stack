import type { HttpOperations } from "./interfaces/HttpOperations.ts";
import {
  authenticateOAuthAccessToken,
  authenticateOperatorJwt,
  authenticateProductJwt,
  authenticateReceiverJwt,
  authenticateServiceAccountToken,
  authenticateSession,
  authenticateWayOutCaller,
  servesOperators,
} from "./modules/identity/index.ts";
import { lookupModules } from "./modules/registry/index.ts";
import { signTenantClientCertificate } from "./modules/trust/index.ts";

/**
 * What the HTTP layer runs of the modules, for the application context
 * (like `outboxConsumers.ts`, it combines modules so that `src/http/` need
 * not import them).
 */
export const httpOperations: HttpOperations = {
  authenticateSession,
  authenticateOAuthAccessToken,
  authenticateServiceAccountToken,
  servesOperators,
  authenticateOperatorJwt,
  authenticateProductJwt,
  authenticateReceiverJwt,
  authenticateWayOutCaller,
  lookupModules,
  signTenantClientCertificate,
};
