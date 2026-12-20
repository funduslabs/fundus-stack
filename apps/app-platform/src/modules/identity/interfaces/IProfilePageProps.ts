import type { ReactNode } from "react";

/** Props of `ProfilePage`. */
export interface IProfilePageProps {
  /** The development section of the registry, last; it shows only with `platform.develop_modules`. */
  readonly development?: ReactNode;
}
