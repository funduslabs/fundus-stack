import { ENDED_DEMO_STYLE } from "./ENDED_DEMO_STYLE.ts";
import { ENDED_DEMO_TEXTS } from "./ENDED_DEMO_TEXTS.ts";
import { escapeHtml } from "./escapeHtml.ts";
import type { IEndedDemo } from "./interfaces/IEndedDemo.ts";

/**
 * The page a browser gets at the address of an ended demo, in the language of
 * the demo: that it has ended, until when its data is kept and where to ask,
 * the last two only when they are known. It names neither the organisation nor
 * a person, needs no script and loads nothing. Its one inline style is what
 * its policy allows (`endedDemoPolicy`), and it reads the same without. The link sends no `Referer`,
 * because the address of a demo can name its company.
 *
 * @param endedDemo - What the platform tells about the demo.
 * @returns The HTML of the page.
 */
export function endedDemoPageOf(endedDemo: IEndedDemo): string {
  const { locale, keptUntil, contactUrl } = endedDemo;
  const texts = ENDED_DEMO_TEXTS[locale];
  const paragraphs = [
    texts.thanks,
    ...(keptUntil === undefined
      ? []
      : [`${texts.kept[0]}${dayHtmlOf(keptUntil, texts.date)}${texts.kept[1]}`]),
    ...(contactUrl === undefined
      ? []
      : [
          `${texts.question} <a href="${escapeHtml(contactUrl)}" rel="noreferrer">${escapeHtml(texts.contact)}</a>`,
        ]),
  ];
  return `<!doctype html>
<html lang="${locale}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>${texts.title}</title>
<style>${ENDED_DEMO_STYLE}</style>
</head>
<body>
<main>
<h1>${texts.title}</h1>
${paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("\n")}
</main>
</body>
</html>
`;
}

/** A day (`2026-01-31`) as people of the language write it. */
function dayHtmlOf(day: string, language: string): string {
  const format = new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" });
  return `<time datetime="${escapeHtml(day)}">${escapeHtml(format.format(new Date(day)))}</time>`;
}
