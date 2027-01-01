import type { Lang } from "./content";

/**
 * Legal notice (§ 5 DDG) and the German privacy policy. The English one is privacy.html, which also holds the switch that
 * turns counting off; never generate a page at /privacy here, it would overwrite that file. Keep both texts in sync with src/lib/analytics.ts.
 */
export interface LegalPage { path: string; lang: Lang; title: string; description: string; h1: string; /** Trusted HTML. */ html: string; other?: LegalPath }
type LegalPath = "/privacy";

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
    description: "Was Kiesel Snap verarbeitet und was nicht: kein Upload, keine Cookies, nur anonyme Zählung der Nutzung.",
    html: `<section><h2>Verantwortlicher</h2>${address("Deutschland")}<p>Fragen zum Datenschutz und Anfragen zu deinen Rechten: ${MAIL}</p></section>
<section><h2>Deine Fotos</h2><p>Dein Foto wird nur in deinem Browser verarbeitet, auch wenn du es mit der Kamera aufnimmst. Das Foto, dein Gesicht und daraus gewonnene Maße werden nie an uns oder andere gesendet. Das Foto ist weg, sobald du die Seite schließt.</p></section>
<section><h2>Was wir zählen</h2><p>Die App ist kostenlos und soll sich durch Werbung finanzieren. Dafür, und um sie zu verbessern, müssen wir wissen, wie viel sie genutzt wird. Wir zählen diese Schritte, jeden höchstens einmal pro Besuch:</p>
<ul><li>die App wurde geöffnet</li><li>ein Foto wurde hinzugefügt</li><li>ein Ergebnis wurde gespeichert oder gedruckt, und welche Art: Bogen, einzelnes Foto oder Ausdruck</li></ul>
<p>Zu jeder Zählung speichern wir nur:</p>
<ul><li>das gewählte Passbildformat und bei Bogen und Ausdruck das Papierformat</li><li>das Land, aus dem die Verbindung kommt, geschätzt von unserem Hosting-Anbieter</li><li>die bevorzugte Sprache deines Browsers</li><li>die Geräteart: Telefon, Tablet oder Computer</li><li>die Uhrzeit, auf die volle Stunde abgerundet</li></ul></section>
<section><h2>Was wir nicht tun</h2><p>Wir setzen keine Cookies und vergeben keine Kennung für dich, dein Gerät oder deinen Besuch. Wir erstellen keinen Geräte-Fingerabdruck und speichern keine IP-Adresse zu den Zählungen. Wir nutzen keine Werbe- oder Analysedienste anderer Firmen. Werbekunden sehen nur Gesamtzahlen.</p></section>
<section><h2>Zählung abschalten</h2><p>Du kannst die Zählung für deinen Browser mit dem <a href="/privacy#off">Schalter auf der englischen Datenschutzseite</a> abschalten. Sendet dein Browser „Global Privacy Control“ oder „Do Not Track“, zählen wir dich ebenfalls nicht.</p></section>
<section><h2>Was auf deinem Gerät gespeichert wird</h2><p>Nichts, außer du schaltest die Zählung ab. Dann merkt sich dein Browser diese Entscheidung, damit wir sie beachten können (§ 25 Abs. 2 Nr. 2 TDDDG). Wenn du die Daten dieser Website im Browser löschst, ist auch sie weg.</p></section>
<section><h2>Hosting und Empfänger</h2><p>Vercel Inc. (USA) liefert die App aus und nimmt die Zählungen entgegen. Dabei verarbeitet Vercel technisch notwendige Daten wie IP-Adresse, Zeitpunkt, aufgerufene Adresse und Browser, um die Seite auszuliefern und zu schützen, und bewahrt sie unter Umständen kurzzeitig in Server-Protokollen auf.</p><p>Supabase Inc. (USA) speichert die Zählungen in einer Datenbank in Frankfurt. Sie kommen von unserem Server, nicht von deinem Browser; Supabase erhält deine IP-Adresse also nicht.</p><p>Beide arbeiten als Auftragsverarbeiter für uns. Gelangen Daten in die USA, geschieht das auf Grundlage des EU-US Data Privacy Framework oder der Standardvertragsklauseln der EU.</p></section>
<section><h2>Rechtsgrundlage</h2><p>Auslieferung, Absicherung und Zählung beruhen auf unserem berechtigten Interesse (Art. 6 Abs. 1 lit. f DSGVO), eine kostenlose App sicher zu betreiben, zu verbessern und Werbekunden ihre Nutzung zu zeigen. Für die Zählung fragen wir nicht nach einer Einwilligung, weil sie nichts auf deinem Gerät speichert oder ausliest (§ 25 TDDDG) und nicht mit dir verknüpft ist.</p></section>
<section><h2>Speicherdauer</h2><p>Zählungen werden nach 13 Monaten automatisch gelöscht.</p></section>
<section><h2>Deine Rechte</h2><p><strong>Du kannst der Verarbeitung auf Grundlage unserer berechtigten Interessen jederzeit widersprechen (Art. 21 DSGVO)</strong>, am einfachsten mit dem Schalter oben. Du hast außerdem das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15 bis 18 und 20 DSGVO). Weil die Zählungen keine Kennung enthalten, können wir nicht feststellen, ob welche von dir stammen (Art. 11 DSGVO).</p><p>Du kannst dich bei einer Aufsichtsbehörde beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA). Du bist nicht verpflichtet, Daten bereitzustellen.</p></section>
<section class="small"><p>Stand: 1. Januar 2027</p></section>`,
  },
];
