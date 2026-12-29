import { type JSX, useContext } from "react";
import type { INeverRecordProps } from "../interfaces/INeverRecordProps.ts";
import { NeverRecordContext } from "../providers/NeverRecordContext.ts";
import { neverRecordMarkOf } from "../services/neverRecordMarkOf.ts";

/**
 * Keeps its content out of recordings of the screen: everything that shows or
 * accepts a password, a secret, a token, a code or a private key, or shows a
 * certificate. It also covers the dialogs, menus and tooltips of
 * `@fundusstack/module-sdk/components` that the content opens. Its element
 * does not change the layout. A whole page takes `NEVER_RECORDED_PAGE`.
 *
 * @param props See {@link INeverRecordProps}.
 * @returns The content, marked.
 */
export function NeverRecord({ isActive = true, children }: INeverRecordProps): JSX.Element {
  const isInherited = useContext(NeverRecordContext);
  const isNeverRecorded = isActive || isInherited;
  return (
    <NeverRecordContext.Provider value={isNeverRecorded}>
      <div style={{ display: "contents" }} {...neverRecordMarkOf(isNeverRecorded)}>
        {children}
      </div>
    </NeverRecordContext.Provider>
  );
}
