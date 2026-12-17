// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/inter";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource-variable/geist";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/space-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- font stylesheet
import "@fontsource/dm-mono/400.css";
// oxlint-disable-next-line import/no-unassigned-import -- the host's stylesheet
import "./styles.css";
import { startHost } from "./services/startHost.tsx";

/** Starts the console in the page's `#root`; `cspNonce.ts`, the first entry, has set the nonce. */
function mount(): void {
  const root = document.getElementById("root");
  if (root !== null) void startHost(root);
}

mount();
