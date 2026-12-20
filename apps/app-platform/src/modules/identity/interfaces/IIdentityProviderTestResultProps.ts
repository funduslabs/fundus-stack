import type { IIdentityProviderTest } from "@fundusstack/platform-sdk";
import type { UseMutationResult } from "@tanstack/react-query";

/** Props of `IdentityProviderTestResult`. */
export interface IIdentityProviderTestResultProps {
  /** The test of the provider: running, or with its checks. */
  readonly test: UseMutationResult<IIdentityProviderTest, Error, void>;
}
