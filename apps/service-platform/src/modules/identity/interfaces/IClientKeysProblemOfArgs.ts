import type { IPlatformConfig } from "../../../interfaces/IPlatformConfig.ts";
import type { IClientRegistrationRequest } from "./IClientRegistrationRequest.ts";

/**
 * The keys of a registration and the rules they must follow.
 */
export interface IClientKeysProblemOfArgs {
  /** The registration request. */
  readonly request: IClientRegistrationRequest;
  /** `platform.oauth.jwksUri`. */
  readonly rules: IPlatformConfig["oauth"]["jwksUri"];
}
