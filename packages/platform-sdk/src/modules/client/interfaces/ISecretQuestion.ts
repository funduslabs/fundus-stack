/** One entry of `POST /secret-resolutions`: a secret by its reference, or by the name the manifest declares. */
export type ISecretQuestion = { readonly reference: string } | { readonly declaredName: string };
