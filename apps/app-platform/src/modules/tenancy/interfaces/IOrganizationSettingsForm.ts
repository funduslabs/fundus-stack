import type { FormEvent, RefObject } from "react";
import type { IOrganizationSettingsDraft } from "./IOrganizationSettingsDraft.ts";

/** The state of the form of the organisation's settings. */
export interface IOrganizationSettingsForm {
  /** The element of the form. */
  readonly element: RefObject<HTMLFormElement | null>;
  /** What the form shows. */
  readonly draft: IOrganizationSettingsDraft;
  /** Whether the name, trimmed, is empty. */
  readonly isNameMissing: boolean;
  /** Whether something differs from what was read. */
  readonly isChanged: boolean;
  /** Whether a save runs. */
  readonly isSaving: boolean;
  /** Whether enforcing single sign-on is chosen while no active break-glass user exists. */
  readonly isBreakGlassMissing: boolean;
  /** Why the last save of enforced single sign-on was refused, while it is still chosen. */
  readonly ssoRefusal: string | undefined;
  /** Replaces the draft. */
  readonly change: (draft: IOrganizationSettingsDraft) => void;
  /** Saves the draft with its name trimmed, unless that is empty. */
  readonly submit: (event: FormEvent) => void;
  /** Saves the draft like `submit`; `false` if the name is missing, which the form then shows, or it was refused. */
  readonly save: () => Promise<boolean>;
  /** Goes back to the settings as read. */
  readonly discard: () => void;
}
