import type { Meta } from "@storybook/react-vite";
import { consentingTo } from "../../../../test/fixtures/authPageHandlers.ts";
import { at, routeMeta } from "../../../../test/fixtures/routeStories.tsx";

const meta = { ...routeMeta, title: "Routes/Consent" } satisfies Meta;

export default meta;

const CONSENT = {
  path: "/consent?authorization=01900000-0016-7636-8c61-756465000000",
  heading: "Allow Claude Desktop to act as you in Notes?",
};

export const Consent = at(CONSENT);

/** The address with a trailing slash is the consent screen too. */
export const ConsentWithSlash = at({
  ...CONSENT,
  path: "/consent/?authorization=01900000-0016-7636-8c61-756465000000",
});

/** The platform sends the browser to another callback than the one the screen showed. */
export const ConsentToOtherCallback = consentingTo(CONSENT, {
  redirectUri: "https://evil.example/callback?code=c",
});

/** The platform changes a query parameter of the callback the screen showed. */
export const ConsentToChangedQuery = consentingTo(CONSENT, {
  authorization: { redirectUri: "http://127.0.0.1:33418/callback?tenant=a" },
  redirectUri: "http://127.0.0.1:33418/callback?tenant=b&code=c",
});

/** The platform answers a redirect URI that runs a script. */
export const ConsentToScript = consentingTo(CONSENT, { redirectUri: "javascript:alert(1)" });

/** A native app's callback, with a private-use scheme. */
export const ConsentForNativeApp = consentingTo(CONSENT, {
  authorization: { redirectUri: "com.example.app://trusted.example/cb" },
});

/** An application that only signs the user in, without a product. */
export const ConsentToSignIn = consentingTo(
  { ...CONSENT, heading: "Sign in to Claude Desktop with your account?" },
  { authorization: { product: null, productName: null } },
);

/** A request the platform no longer knows. */
export const ConsentGone = at({
  path: "/consent?authorization=01900000-0016-7636-8c61-000000000000",
  heading: "This request is no longer valid",
});

/** An address without a request. */
export const ConsentWithoutRequest = at({ path: "/consent", heading: "This request is no longer valid" });
