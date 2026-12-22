/** One address in the list of a `UrlControl`. */
export interface IUrlControlAddress {
  /** The URL; it identifies the address and is what `onAddressSelect` receives. */
  readonly url: string;
  /** The name of the address. */
  readonly name: string;
  /** Secondary text below the name. */
  readonly description?: string | undefined;
  /** An address that cannot be chosen is listed, but greyed out. */
  readonly canBeChosen: boolean;
}
