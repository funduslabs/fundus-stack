import type { ReactNode } from "react";

/** Props of `NeverRecord`. */
export interface INeverRecordProps {
  /** Whether the content is never recorded; `true` by default. Inside another active `NeverRecord` it always is. */
  readonly isActive?: boolean;
  /** What is never recorded, with every dialog, menu and tooltip it opens. */
  readonly children: ReactNode;
}
