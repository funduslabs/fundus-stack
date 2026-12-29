/** A page of the console, as receivers of usage events know it: never its address, query or title. */
export interface IUsagePage {
  /** The slug of the product the page belongs to: `platform` for the host, `customer_module` for any module of a customer. */
  readonly product: string;
  /** The pattern of its route, such as `/gateway/servers/{serverId}`; absent for the module of a customer. */
  readonly route?: string;
  /** Whether the screen may be recorded while the page is shown. Treat anything but `true` as no. */
  readonly isRecordable: boolean;
}
