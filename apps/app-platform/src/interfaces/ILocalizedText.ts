/** A text in English, German and possibly further languages. */
export type ILocalizedText = Readonly<Record<string, string>> & { readonly en: string; readonly de: string };
