/** Props of `PageSaveBar`. */
export interface IPageSaveBarProps {
  /** Whether the page has unsaved changes. */
  readonly isChanged: boolean;
  /** Whether the changes are being saved. */
  readonly isSaving: boolean;
  /** Whether the changes cannot be saved as they are. */
  readonly isSaveDisabled?: boolean;
  /** The `id` of the page's form, which the save button of the bar submits; without it, the button calls `save`. */
  readonly form?: string;
  /** Saves the changes; `false` if they were not saved, so the user stays on the page. */
  readonly save: () => Promise<boolean>;
  /** Goes back to what was last saved. */
  readonly onDiscard: () => void;
}
