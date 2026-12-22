import type { operations } from "@fundusstack/platform-sdk";

/** The query parameters of `GET /secret-folders`. */
export type ISecretFoldersQuery = NonNullable<operations["listSecretFolders"]["parameters"]["query"]>;
