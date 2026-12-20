/** What the development section's form holds: the slug and the address as typed. */
export interface ILocalModuleDraft {
  /** The slug of the module to replace, or of a new module. */
  readonly slug: string;
  /** The address of the development server. */
  readonly url: string;
}
