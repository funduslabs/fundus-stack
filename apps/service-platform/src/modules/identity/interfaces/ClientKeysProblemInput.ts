import type { PlatformConfig } from "../../../config/interfaces/PlatformConfig.ts";
import type { ClientRegistrationRequest } from "./ClientRegistrationRequest.ts";

/**
 * The keys of a registration and the rules they must follow.
 */
export interface ClientKeysProblemInput {
  /** The registration request. */
  readonly request: ClientRegistrationRequest;
  /** `platform.oauth.jwksUri`. */
  readonly rules: PlatformConfig["oauth"]["jwksUri"];
}
