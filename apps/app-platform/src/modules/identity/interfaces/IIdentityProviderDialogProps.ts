import type { IVersionedIdentityProvider } from "@fundusstack/platform-sdk";
import type { RefObject } from "react";

/** Props of `IdentityProviderDialog`. */
export interface IIdentityProviderDialogProps {
  /** Whether the dialog is open. */
  readonly open: boolean;
  /** Closes the dialog. */
  readonly onOpenChange: (open: boolean) => void;
  /** The provider to change; the dialog adds a new one without it. */
  readonly provider?: IVersionedIdentityProvider;
  /** Gets the saved provider. */
  readonly onSaved: (saved: IVersionedIdentityProvider) => void;
  /** The control focus goes back to when the dialog closes. */
  readonly returnFocusTo?: RefObject<HTMLElement | null>;
}
