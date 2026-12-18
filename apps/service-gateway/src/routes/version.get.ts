import { describeOperation, handleVersion } from "@fundusstack/server";
import { defineHandler } from "nitro";
import { useServerApplication } from "../clients/useServerApplication.ts";

/** `GET /version`: name and version of the running build. */
export default defineHandler({
  middleware: [describeOperation({ operationId: "getVersion" })],
  handler: () => handleVersion(useServerApplication()),
});
