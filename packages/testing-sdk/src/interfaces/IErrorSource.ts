/** The JSON:API `source` of an error: the body pointer, query parameter or header at fault. */
export type IErrorSource = { pointer: string } | { parameter: string } | { header: string };
