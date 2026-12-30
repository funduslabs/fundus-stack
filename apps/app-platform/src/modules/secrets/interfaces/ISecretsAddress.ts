import type { ISecretsTab } from "./ISecretsTab.ts";

/** What the address of the secret pages opens: `/organization/secrets?reference=…`, or `/organization/secrets?path=…&tab=access`. */
export interface ISecretsAddress {
  /** The reference of the secret whose page is open; none in the browser of folders. */
  readonly reference: string | undefined;
  /** The path of the open folder, `/` by default. */
  readonly path: string;
  /** The open tab of the folder. */
  readonly tab: ISecretsTab;
}
