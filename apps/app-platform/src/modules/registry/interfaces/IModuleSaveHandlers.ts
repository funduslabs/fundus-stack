/** What `useModuleSaves` tells its form. */
export interface IModuleSaveHandlers {
  /** Called once the changes are saved. */
  readonly onSaved: () => void;
  /** Gets why the platform refused them. */
  readonly onRefused: (error: Error) => void;
}
