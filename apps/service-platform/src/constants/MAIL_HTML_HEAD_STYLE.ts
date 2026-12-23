/**
 * The style sheet in the head of every system mail: smaller padding on
 * phones, and the dark colours of the Fundus theme for mail programs that
 * follow `prefers-color-scheme` (Apple Mail, Outlook on the Mac and the web
 * by `data-ogsc`/`data-ogsb`). Gmail colours dark mode itself; the inline
 * light colours stay readable when it does. Every rule repeats a class of
 * `mailHtmlOf`, whose inline styles are the light colours.
 */
export const MAIL_HTML_HEAD_STYLE = `
:root { color-scheme: light dark; supported-color-schemes: light dark; }
body { margin: 0; padding: 0; width: 100%; -webkit-text-size-adjust: 100%; }
a { text-decoration: underline; }
@media (max-width: 620px) {
  .fm-outer { padding: 16px 8px !important; }
  .fm-card { padding: 24px 20px !important; }
  .fm-code { font-size: 28px !important; letter-spacing: 6px !important; }
}
@media (prefers-color-scheme: dark) {
  .fm-bg { background-color: #101013 !important; }
  .fm-card { background-color: #17171b !important; border-color: #2a2a31 !important; }
  .fm-fg { color: #fafaf4 !important; }
  .fm-muted { color: #a1a1aa !important; }
  .fm-code { background-color: #0c0c0e !important; border-color: #3d3d45 !important; color: #fafaf4 !important; }
  .fm-button { background-color: #fafaf4 !important; }
  .fm-button a { color: #101013 !important; }
  .fm-link { color: #ff8e61 !important; }
}
[data-ogsc] .fm-fg { color: #fafaf4 !important; }
[data-ogsc] .fm-muted { color: #a1a1aa !important; }
[data-ogsc] .fm-link { color: #ff8e61 !important; }
[data-ogsc] .fm-button a { color: #101013 !important; }
[data-ogsb] .fm-bg { background-color: #101013 !important; }
[data-ogsb] .fm-card { background-color: #17171b !important; }
[data-ogsb] .fm-code { background-color: #0c0c0e !important; }
[data-ogsb] .fm-button { background-color: #fafaf4 !important; }
`;
