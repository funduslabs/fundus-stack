import type { FormEvent } from "react";
import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

/** The state of the form of the organisation's settings. */
export interface IOrganizationSettingsForm {
  /** What the form shows. */
  readonly draft: IOrganizationSettingsDraft;
  /** Whether the name, trimmed, is empty. */
  readonly isNameMissing: boolean;
  /** Whether saving is allowed: something changed, the name is set and no save runs. */
  readonly canSave: boolean;
  /** Replaces the draft. */
  readonly change: (draft: IOrganizationSettingsDraft) => void;
  /** Saves the draft with its name trimmed. */
  readonly submit: (event: FormEvent) => void;
}
