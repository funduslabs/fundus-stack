/** A mock function of `fn()` from `storybook/test`, as a story's arg. */
export interface IStorybookMock {
  readonly mock: { readonly calls: readonly (readonly unknown[])[] };
}
