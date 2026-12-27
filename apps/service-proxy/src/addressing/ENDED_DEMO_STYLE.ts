/**
 * The style of the page of an ended demo, inline, as the page loads nothing.
 * Colours and sizes are those of the sign-in screen (`theme.css` of
 * `@fundusstack/module-sdk/components`) as plain values, without its brand colours and fonts.
 */
export const ENDED_DEMO_STYLE = `
:root {
  --canvas: #f5f4ef; --surface: #fbfbf8; --border: #e4e3de; --fg: #18181b; --muted: #55555e;
  --primary: #101013; --primary-hover: #2a2a30; --on-primary: #fafaf4;
}
@media (prefers-color-scheme: dark) {
  :root {
    --canvas: #101013; --surface: #17171b; --border: #2a2a31; --fg: #fafaf4; --muted: #a1a1aa;
    --primary: #fafaf4; --primary-hover: #e4e2d6; --on-primary: #101013;
  }
}
* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; min-height: 100svh; padding: 1.5rem;
  display: flex; align-items: center; justify-content: center;
  background: var(--canvas); color: var(--muted);
  font: 1rem/1.5 system-ui, sans-serif;
}
main {
  width: 100%; max-width: 26rem; padding: 2rem;
  background: var(--surface); border: 1px solid var(--border); border-radius: 0.375rem;
}
h1 { margin: 0; color: var(--fg); font-size: 1.5rem; line-height: 2rem; font-weight: 600; text-wrap: balance; }
p { margin: 1rem 0 0; text-wrap: pretty; }
time { color: var(--fg); white-space: nowrap; }
a {
  display: block; width: fit-content; margin-top: 1rem; padding: 0.625rem 1.25rem;
  border: 1px solid transparent; border-radius: 0.25rem;
  background: var(--primary); color: var(--on-primary); font-weight: 500; text-decoration: none;
}
a:hover { background: var(--primary-hover); }
a:focus-visible { outline: 2px solid var(--fg); outline-offset: 3px; }
`;
