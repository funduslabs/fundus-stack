/** What `defineModuleTestConfig` needs to know of a frontend or package. */
export interface IDefineModuleTestConfigArgs {
  /**
   * The port the built Storybook is served on during the tests; one per
   * frontend or package, so Turborepo can run them side by side.
   */
  readonly port: number;
  /** The output of `storybook build`, relative to the config: `storybook-static` by default. */
  readonly storybookDir?: string;
}
