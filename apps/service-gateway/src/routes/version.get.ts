import { describeOperation, handleVersion } from "@fundusstack/server";
import { defineHandler } from "nitro";
import { readApplicationContext } from "../readApplicationContext.ts";

/** `GET /version`: name and version of the running build. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getVersion" })],
  handler: (event) => handleVersion(readApplicationContext(event)),
});
