/** Where the help of the installation is: with a module, behind the contact link, or nowhere. */
export type ISupportTarget =
  | { readonly kind: "module" }
  | {
      readonly kind: "link";
      /** The contact link of the installation, a web page or a `mailto:` address. */
      readonly url: string;
    }
  | { readonly kind: "none" };
