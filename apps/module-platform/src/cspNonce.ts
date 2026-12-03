/**
 * @file Hands the page's Content Security Policy nonce to the bundler's
 * runtime before any other module runs. The service puts a fresh nonce in
 * `<meta property="csp-nonce">` and in `style-src` of each host page
 * (hostPageMiddleware of service-platform). Libraries that add style
 * elements at runtime, such as Radix's scroll lock (`react-style-singleton`),
 * read `__webpack_nonce__` and set it on them, so the policy needs no
 * `'unsafe-inline'`. Browsers hide the `nonce` attribute; the property
 * keeps it.
 */

declare let __webpack_nonce__: string | undefined;

const nonce = document.querySelector<HTMLMetaElement>('meta[property="csp-nonce"]')?.nonce;
// The placeholder is left when no service answered the page, as in `rsbuild dev`.
if (nonce !== undefined && nonce !== "" && nonce !== "__FUNDUS_CSP_NONCE__") __webpack_nonce__ = nonce;
