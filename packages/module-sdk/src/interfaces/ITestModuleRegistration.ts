/** How `ITestPlatform.register` registers a module; everything is optional. */
export interface ITestModuleRegistration {
  /** The name of the registration; the slug by default. */
  readonly name?: string;
  /** The index in the module list of the platform; after every module registered before by default. */
  readonly position?: number;
}
