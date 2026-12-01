/**
 * @file Public API of the oauth module (OAuth 2.1 authorization server and
 * OpenID provider, ADR 0011): applications, consents, grants, codes and
 * tokens. The only file other modules, the HTTP layer and the composition
 * root import from.
 */
export { authorizeHandler } from "./handlers/authorizeHandler.ts";
export { decideAuthorizationHandler } from "./handlers/decideAuthorizationHandler.ts";
export { getApplicationHandler } from "./handlers/getApplicationHandler.ts";
export { getAuthorizationHandler } from "./handlers/getAuthorizationHandler.ts";
export { getOpenIdConfigurationHandler } from "./handlers/getOpenIdConfigurationHandler.ts";
export { getProtectedResourceMetadataHandler } from "./handlers/getProtectedResourceMetadataHandler.ts";
export { getUserApplicationHandler } from "./handlers/getUserApplicationHandler.ts";
export { getUserinfoHandler } from "./handlers/getUserinfoHandler.ts";
export { listApplicationsHandler } from "./handlers/listApplicationsHandler.ts";
export { listUserApplicationsHandler } from "./handlers/listUserApplicationsHandler.ts";
export { registerClientHandler } from "./handlers/registerClientHandler.ts";
export { revokeTokenHandler } from "./handlers/revokeTokenHandler.ts";
export { revokeUserApplicationHandler } from "./handlers/revokeUserApplicationHandler.ts";
export { tokenHandler } from "./handlers/tokenHandler.ts";
export { updateApplicationHandler } from "./handlers/updateApplicationHandler.ts";
export { authenticateOAuthAccessToken } from "./services/authenticateOAuthAccessToken.ts";
export { endAuthorizationsOfRemovedUser } from "./services/endAuthorizationsOfRemovedUser.ts";
export { invalidTokenError } from "./services/invalidTokenError.ts";
export { isOAuthAccessTokenOpen } from "./services/isOAuthAccessTokenOpen.ts";
export { resourceMetadataChallengeOf } from "./services/resourceMetadataChallengeOf.ts";
