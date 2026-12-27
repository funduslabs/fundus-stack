import type { ISecretAddress } from "../../secretControls/interfaces/ISecretAddress.ts";

/** Props of {@link SecretFieldCreate}. */
export interface ISecretFieldCreateProps {
  /** The path of the folder the secret is created in. */
  readonly path: string;
  /** The name the form starts with. */
  readonly suggestedName: string | undefined;
  /** Called with the new secret once the platform stored it. */
  readonly onCreated: (secret: ISecretAddress) => void;
  /** Called when the user goes back to the picker. */
  readonly onCancel: () => void;
}
