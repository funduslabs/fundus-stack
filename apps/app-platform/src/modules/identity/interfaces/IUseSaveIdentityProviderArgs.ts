import type { IUsageFlow } from "@fundusstack/module-sdk";
import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";

/** Arguments of `useSaveIdentityProvider`. */
export interface IUseSaveIdentityProviderArgs {
  /** The provider to change; a new one is created without it. */
  readonly provider: IVersionedIdentityProvider | undefined;
  /** Reports how the creation of a new one went. */
  readonly flow: IUsageFlow;
  /** Gets the saved provider, without its secret. */
  readonly onSaved: (saved: IVersionedIdentityProvider) => void;
  /** Gets a refusal of the platform. */
  readonly onError: (error: Error) => void;
}
