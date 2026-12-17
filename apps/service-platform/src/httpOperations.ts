import type { HttpOperations } from "./interfaces/HttpOperations.ts";
import { authenticateOAuthAccessToken } from "./modules/identity/services/authenticateOAuthAccessToken.ts";
import { authenticateOperatorJwt } from "./modules/identity/services/authenticateOperatorJwt.ts";
import { authenticateProductJwt } from "./modules/identity/services/authenticateProductJwt.ts";
import { authenticateReceiverJwt } from "./modules/identity/services/authenticateReceiverJwt.ts";
import { authenticateServiceAccountToken } from "./modules/identity/services/authenticateServiceAccountToken.ts";
import { authenticateSession } from "./modules/identity/services/authenticateSession.ts";
import { authenticateWayOutCaller } from "./modules/identity/services/authenticateWayOutCaller.ts";
import { servesOperators } from "./modules/identity/services/servesOperators.ts";
import { lookupModules } from "./modules/registry/services/lookupModules.ts";
import { signTenantClientCertificate } from "./modules/trust/services/signTenantClientCertificate.ts";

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
