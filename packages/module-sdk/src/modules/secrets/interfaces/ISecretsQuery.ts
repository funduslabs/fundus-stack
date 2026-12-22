import type { operations } from "@fundusstack/platform-sdk";

/** The query parameters of `GET /secrets`. */
export type ISecretsQuery = NonNullable<operations["listSecrets"]["parameters"]["query"]>;
