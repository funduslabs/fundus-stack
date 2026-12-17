/**
 * @file Hands the page's Content Security Policy nonce to the bundler's
 * runtime before any other module runs: `rsbuild.config.ts` names this file
 * first in `source.entry`. Whoever sets the policy of the host page replaces
 * the placeholder in `<meta property="csp-nonce">` with a fresh nonce for
 * every answer and names it in `style-src`: today `service-platform`
 * (hostPageMiddleware), then `service-gateway`, which owns the policy and
 * forwards the page from the image of this app. Libraries that add style
 * elements at runtime, such as Radix's scroll lock (`react-style-singleton`),
 * read `__webpack_nonce__` and set it on them, so the policy needs no
 * `'unsafe-inline'`. Browsers hide the `nonce` attribute; the property keeps it.
 */

/** Sets `__webpack_nonce__` to the nonce of the page, if a policy set one. */
function setNonce(): void {
  const nonce = document.querySelector<HTMLMetaElement>('meta[property="csp-nonce"]')?.nonce;
  // The placeholder is left when nothing set a policy, as in `rsbuild dev`.
  if (nonce !== undefined && nonce !== "" && nonce !== "__FUNDUS_CSP_NONCE__") __webpack_nonce__ = nonce;
}

setNonce();
