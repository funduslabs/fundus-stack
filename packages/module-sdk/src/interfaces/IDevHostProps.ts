/** The props of `DevHost` and the arguments of `mountDevHost`. */
export interface IDevHostProps {
  /** The slug of the module. */
  readonly slug: string;
  /** Loads the module's `./module` through Module Federation: the namespace with its default export. */
  readonly load: () => Promise<unknown>;
}
