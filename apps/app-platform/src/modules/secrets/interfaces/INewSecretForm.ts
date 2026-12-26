import type { ISecretDraft } from "@fundusstack/module-sdk/components";

/** The state of the form of a new secret. */
export interface INewSecretForm {
  /** The paths of the folders of the internal store the user may list. */
  readonly paths: readonly string[];
  /** The path of the folder the secret is created in. */
  readonly path: string;
  /** Chooses another folder. */
  readonly setPath: (path: string) => void;
  /** Whether the secret is being created. */
  readonly isPending: boolean;
  /** Why the platform refused it. */
  readonly error: Error | null;
  /** Drops what was typed and the refusal. */
  readonly reset: () => void;
  /** Creates the secret. */
  readonly submit: (draft: ISecretDraft) => void;
}
