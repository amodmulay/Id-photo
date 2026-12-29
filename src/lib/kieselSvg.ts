import { KIESEL_BODY, KIESEL_FACES, KIESEL_VIEW_BOX, type KieselMood } from "./kiesel";

/** Kiesel.tsx from the mascot repo as a string, since this app has no React. Colours are in style.css.
    Always decorative, so the text beside it has to say what is going on. */
export function kieselSvg(mood: KieselMood): string {
  const face = KIESEL_FACES[mood].map(({ path, lineWidth }) => lineWidth
    ? `<path class="kiesel-line" d="${path}" stroke-width="${lineWidth}" stroke-linecap="round"/>`
    : `<path class="kiesel-dot" d="${path}"/>`).join("");
  return `<svg class="kiesel" aria-hidden="true" data-kiesel="${mood}" viewBox="0 0 ${KIESEL_VIEW_BOX.width} ${KIESEL_VIEW_BOX.height}"><path class="kiesel-body" d="${KIESEL_BODY}"/>${face}</svg>`;
}

/** Fill in every `<!--kiesel:mood-->` of a page, so Kiesel is there from the first paint. */
export function placeKiesel(html: string): string {
  return html.replace(/<!--kiesel:(\w+)-->/g, (_, mood: string) => {
    if (!Object.hasOwn(KIESEL_FACES, mood)) throw new Error(`Kiesel has no mood "${mood}"`);
    return kieselSvg(mood as KieselMood);
  });
}
