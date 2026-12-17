import type { ReactNode } from "react";
import type { IProductLoadProblem } from "./IProductLoadProblem.ts";

/** Props of `ProductLoadProblem`. */
export interface IProductLoadProblemProps {
  /** Why the console cannot load the product. */
  readonly problem: IProductLoadProblem;
  /** The platform's reason, for the owner and the admins. */
  readonly reason: ReactNode;
}
