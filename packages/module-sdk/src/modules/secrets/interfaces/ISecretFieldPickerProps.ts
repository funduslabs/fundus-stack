import type { ISecretAddress } from "../../secretControls/interfaces/ISecretAddress.ts";

/** Props of {@link SecretFieldPicker}. */
export interface ISecretFieldPickerProps {
  /** The path of the open folder. */
  readonly path: string;
  /** Called with the path of the folder the user opens. */
  readonly onPathChange: (path: string) => void;
  /** The secret chosen at the moment. */
  readonly value: ISecretAddress | null;
  /** Called with the secret the user chooses. */
  readonly onSelect: (secret: ISecretAddress) => void;
  /** Called with the path of the open folder when the user wants a new secret there. */
  readonly onCreate: (path: string) => void;
}
