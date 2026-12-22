import type { paths } from "@fundusstack/platform-sdk";
import type { Client } from "openapi-fetch";

/** The client of the platform API, typed by its OpenAPI document; a failed request throws the error of the host's `fetch`. */
export type ISecretsClient = Client<paths>;
