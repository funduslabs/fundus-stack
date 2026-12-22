import type { FormEvent } from "react";
import type { IFolderDraft } from "./IFolderDraft.ts";

/** The state of the form of a new folder. */
export interface ICreateFolderForm {
  /** What the form holds. */
  readonly draft: IFolderDraft;
  /** Changes a part of it. */
  readonly change: (changes: Partial<IFolderDraft>) => void;
  /** What is wrong with the name, once the user submitted. */
  readonly nameError: string | undefined;
  /** What is wrong with the source, once the user submitted. */
  readonly sourceError: string | undefined;
  /** Why the platform refused the folder. */
  readonly failure: string | undefined;
  /** Whether the folder is being created. */
  readonly isPending: boolean;
  /** Checks the form and creates the folder. */
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}
