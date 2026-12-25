/** A tour of a module as the host offers it, in the language of the page. */
export interface ITour {
  /** The key of the plugin. */
  readonly key: string;
  /** The name of the tour, also its entry in the menus. */
  readonly title: string;
  /** What people see and how long it takes. */
  readonly description: string;
  /** The name of the module. */
  readonly moduleName: string;
  /** Opens the page of the module that starts the tour. */
  readonly start: () => void;
}
