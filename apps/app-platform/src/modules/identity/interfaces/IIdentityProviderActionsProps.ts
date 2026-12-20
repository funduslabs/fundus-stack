import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import type { RefObject } from "react";

/** Props of `IdentityProviderActions`. */
export interface IIdentityProviderActionsProps {
  /** The provider as read. */
  readonly provider: IVersionedIdentityProvider;
  /** The edit button, where focus returns when the form closes. */
  readonly editButton: RefObject<HTMLButtonElement | null>;
  /** Opens the form that changes the provider. */
  readonly onEdit: () => void;
}
