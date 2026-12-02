import { lazy, useState } from "react";

/**
 * Stand-in for the `./routes` entry of a product. `@funduslabs/module-sdk`
 * (`defineRoutes`) does not exist yet, so the sample exports a lazy component
 * and a function of the React it runs with, to prove the singleton.
 */
export default {
  useState,
  Page: lazy(() => import("./Page.tsx")),
};
