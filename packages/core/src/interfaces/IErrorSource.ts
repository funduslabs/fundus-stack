/** Where invalid input is: a member of the request document, or a query or path parameter. */
export type IErrorSource = { readonly pointer: string } | { readonly parameter: string };
