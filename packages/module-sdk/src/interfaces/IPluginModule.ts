/** The module a plugin comes from. */
export interface IPluginModule {
  /** The slug of the module. */
  readonly slug: string;
  /** The name of the module, from its registration. */
  readonly name: string;
}
