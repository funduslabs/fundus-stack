/** Props of `AccessBreadcrumb`. */
export interface IAccessBreadcrumbProps {
  /** The path of the list: `/organization/roles` or `/organization/permissions`. */
  readonly to: string;
  /** The title of the list. */
  readonly title: string;
  /** The name of the role or permission. */
  readonly name: string;
}
