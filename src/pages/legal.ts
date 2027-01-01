import type { Lang } from "./content";

/** Legal notice (§ 5 DDG) and privacy policy. The privacy text must match what the app really does: no uploads, nothing stored, no statistics. */
export interface LegalPage { path: string; lang: Lang; title: string; description: string; h1: string; /** Trusted HTML. */ html: string; other?: LegalPath }
type LegalPath = "/datenschutz" | "/privacy";

const MAIL = `<a href="mailto:admin@amodmulay.com">admin@amodmulay.com</a>`;
const address = (country: string) => `<p>LST Amod Mulay<br />Pippinger Str. 105<br />81247 München<br />${country}</p>`;

export const LEGAL_LINKS: Record<Lang, [path: string, label: string][]> = {
  de: [["/impressum", "Impressum"], ["/datenschutz", "Datenschutz"]],
  en: [["/impressum", "Impressum"], ["/privacy", "Privacy"]],
};

export const legalPages: LegalPage[] = [
  {
    path: "/impressum", lang: "de", title: "Impressum · Kiesel Snap", h1: "Impressum",
    description: "Anbieterkennzeichnung nach § 5 DDG und Kontakt zu Kiesel Snap.",
    html: `<section><h2>Angaben gemäß § 5 DDG</h2>${address("Deutschland")}</section>
<section><h2>Kontakt</h2><p>E-Mail: ${MAIL}</p></section>
<section lang="en"><h2>Legal notice (English)</h2><p>Information according to § 5 DDG (German Digital Services Act). Provider: LST Amod Mulay, Pippinger Str. 105, 81247 München, Germany. Email: ${MAIL}. See also the <a href="/privacy">privacy policy</a>.</p></section>`,
  },
  {
    path: "/datenschutz", lang: "de", other: "/privacy", title: "Datenschutzerklärung · Kiesel Snap", h1: "Datenschutzerklärung",
    description: "Was Kiesel Snap verarbeitet und was nicht: kein Upload, keine Cookies, keine Statistik.",
    html: `<section><h2>Verantwortlicher</h2>${address("Deutschland")}<p>Fragen zum Datenschutz und Anfragen zu deinen Rechten: ${MAIL}</p></section>
<section><h2>Deine Fotos</h2><p>Dein Foto wird nur in deinem Browser verarbeitet, auch wenn du es mit der Kamera aufnimmst. Es wird nicht hochgeladen und ist weg, sobald du die Seite schließt.</p></section>
<section><h2>Keine Cookies, keine Statistik</h2><p>Die App setzt keine Cookies, speichert keine Angaben über dich auf deinem Gerät und zählt keine Besuche.</p></section>
<section><h2>Aufruf der Seite (Hosting)</h2><p>Die Seite liegt bei Vercel Inc. (USA). Beim Aufruf verarbeitet Vercel technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browser, um die Seite auszuliefern und zu schützen, und bewahrt sie kurzzeitig in Server-Protokollen auf. Rechtsgrundlage ist unser berechtigtes Interesse an einem sicheren und funktionierenden Angebot (Art. 6 Abs. 1 lit. f DSGVO). Dabei können Daten in die USA gelangen.</p></section>
<section><h2>Deine Rechte</h2><p>Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und Widerspruch (Art. 15 bis 21 DSGVO). Du kannst dich außerdem bei einer Aufsichtsbehörde beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA).</p></section>`,
  },
  {
    path: "/privacy", lang: "en", other: "/datenschutz", title: "Privacy policy · Kiesel Snap", h1: "Privacy policy",
    description: "What Kiesel Snap processes and what it does not: no uploads, no cookies, no statistics.",
    html: `<section><h2>Controller</h2>${address("Germany")}<p>Privacy questions and requests about your rights: ${MAIL}</p></section>
<section><h2>Your photos</h2><p>Your photo is processed only in your browser, also when you take it with the camera. It is not uploaded, and it is gone once you close the page.</p></section>
<section><h2>No cookies, no statistics</h2><p>The app sets no cookies, stores nothing about you on your device and does not count visits.</p></section>
<section><h2>Opening the site (hosting)</h2><p>The site is hosted by Vercel Inc. (USA). When you open it, Vercel processes technically necessary data such as your IP address, the time, the address you opened and your browser, to deliver and protect the site, and keeps it briefly in server logs. The legal basis is our legitimate interest in a secure, working service (Art. 6(1)(f) GDPR). Data may reach the USA.</p></section>
<section><h2>Your rights</h2><p>You have the right of access, rectification, erasure, restriction, data portability and objection (Art. 15 to 21 GDPR). You can also complain to a supervisory authority, for example the Bavarian State Office for Data Protection Supervision (BayLDA).</p></section>`,
  },
];
