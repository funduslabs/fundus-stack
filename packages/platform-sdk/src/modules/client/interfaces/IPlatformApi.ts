import type { Client } from "openapi-fetch";
import type { paths } from "../../../generated/v1.ts";

/** The typed `openapi-fetch` client of the platform API, on the types generated from `openapi/v1.json`. */
export interface IPlatformApi extends Client<paths> {}
