import { z } from "zod";
import { SECRET_RIGHTS } from "../constants/SECRET_RIGHTS.ts";

/** The OpenAPI component `SecretRight`. */
export const secretRightSchema = z.enum(SECRET_RIGHTS);
