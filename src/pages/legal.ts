import type { Lang } from "./content";

/** Built from privacy.html, not from this file. */
export const PRIVACY = "/privacy";

/** Legal notice (§ 5 DDG) and privacy policy. The English privacy page is privacy.html at the root, which also has the
 * switch to turn counting off. /datenschutz is its German version: change both together, and only to what the app really does. */
export interface LegalPage { path: string; lang: Lang; title: string; description: string; h1: string; /** Trusted HTML. */ html: string; other?: LegalPath }
type LegalPath = "/datenschutz" | typeof PRIVACY;

const MAIL = `<a href="mailto:admin@amodmulay.com">admin@amodmulay.com</a>`;
const ADDRESS = `<p>LST Amod Mulay<br />Pippinger Str. 105<br />81247 München<br />Deutschland</p>`;

export const LEGAL_LINKS: Record<Lang, [path: string, label: string][]> = {
  de: [["/impressum", "Impressum"], ["/datenschutz", "Datenschutz"]],
  en: [["/impressum", "Impressum"], ["/privacy", "Privacy"]],
};

export const legalPages: LegalPage[] = [
  {
    path: "/impressum", lang: "de", title: "Impressum · Kiesel Snap", h1: "Impressum",
    description: "Anbieterkennzeichnung nach § 5 DDG und Kontakt zu Kiesel Snap.",
    html: `<section><h2>Angaben gemäß § 5 DDG</h2>${ADDRESS}</section>
<section><h2>Kontakt</h2><p>E-Mail: ${MAIL}</p></section>
<section lang="en"><h2>Legal notice (English)</h2><p>Information according to § 5 DDG (German Digital Services Act). Provider: LST Amod Mulay, Pippinger Str. 105, 81247 München, Germany. Email: ${MAIL}. See also the <a href="/privacy">privacy policy</a>.</p></section>`,
  },
  {
    path: "/datenschutz", lang: "de", other: "/privacy", title: "Datenschutzerklärung · Kiesel Snap", h1: "Datenschutzerklärung",
    description: "Was Kiesel Snap verarbeitet und was nicht: kein Upload, keine Cookies, nur anonyme Zählung der Nutzung.",
    html: `<section><h2>Verantwortlicher</h2>${ADDRESS}<p>Fragen zum Datenschutz und Anfragen zu deinen Rechten: ${MAIL}</p></section>
<section><h2>Dein Foto</h2><p>Dein Foto wird nur in deinem eigenen Browser geöffnet, zugeschnitten und mit neuem Hintergrund versehen. Es bleibt nur im Arbeitsspeicher, solange die Seite offen ist. Das Foto, dein Gesicht und alles, was daraus gemessen wird, wird nie an uns oder andere gesendet. Ob du das Ergebnis speicherst, teilst oder druckst, entscheidest du.</p></section>
<section><h2>Was wir zählen</h2><p>Die App ist kostenlos und soll sich durch Werbung finanzieren. Dafür und um sie zu verbessern, müssen wir wissen, wie viel sie genutzt wird. Wir zählen diese Schritte, jeden höchstens einmal pro Besuch:</p>
<ul><li>die App wurde geöffnet</li><li>ein Foto wurde hinzugefügt</li><li>ein Ergebnis wurde gespeichert oder gedruckt, und welche Art: Bogen, einzelnes Foto oder Druck</li></ul>
<p>Zu jeder Zählung speichern wir nur:</p>
<ul><li>das gewählte Passbildformat (etwa „Schengen“) und bei Bögen und Drucken das Papierformat</li><li>das Land, aus dem die Verbindung kommt, geschätzt von unserem Hosting-Anbieter</li><li>die Hauptsprache, die dein Browser anfragt (etwa „de“)</li><li>die Art des Geräts: Handy, Tablet oder Computer</li><li>die Uhrzeit, abgerundet auf die volle Stunde</li></ul></section>
<section><h2>Was wir nicht tun</h2><ul><li>Keine Cookies und keine Kennung für dich, dein Gerät oder deinen Besuch. Wir können nicht erkennen, ob zwei Zählungen von derselben Person stammen.</li><li>Kein Fingerprinting, und keine IP-Adresse bei den Zählungen.</li><li>Keine Werbe- oder Analysedienste anderer Firmen. Werbekunden sehen nur Summen, etwa Besuche pro Monat.</li><li>Kein Verkauf von Daten, keine Profile und keine automatisierten Entscheidungen.</li></ul></section>
<section><h2>Zählung ausschalten</h2><p>Den Schalter dafür findest du auf der <a href="/privacy#count">englischen Datenschutzseite</a> („Count my visits anonymously“). Er gilt für diesen Browser. Sendet dein Browser ein Signal „Global Privacy Control“ oder „Do Not Track“, zählen wir dich ebenfalls nicht.</p></section>
<section><h2>Was auf deinem Gerät gespeichert wird</h2><p>Nichts, außer du schaltest die Zählung aus. Dann merkt sich dein Browser diese Entscheidung, damit wir sie beachten können (§ 25 Abs. 2 Nr. 2 TDDDG). Wenn du die Daten dieser Seite im Browser löschst, ist auch sie weg.</p></section>
<section><h2>Hosting und Empfänger</h2><ul><li><strong>Vercel Inc.</strong> (USA) liefert die App aus und nimmt die Zählungen entgegen. Dabei verarbeitet Vercel wie bei jeder Website deine IP-Adresse und technische Anfragedaten, auch zum Schutz vor Missbrauch, und kann sie kurzzeitig in Server-Protokollen aufbewahren.</li><li><strong>Supabase Inc.</strong> (USA) speichert die Zählungen in einer Datenbank in Frankfurt. Sie kommen von unserem Server, nicht von deinem Browser, deshalb erhält Supabase deine IP-Adresse nicht.</li></ul><p>Beide arbeiten für uns als Auftragsverarbeiter. Gelangen Daten in die USA, geschieht das auf Grundlage des EU-US Data Privacy Framework oder der Standardvertragsklauseln der EU.</p></section>
<section><h2>Rechtsgrundlage</h2><p>Auslieferung, Absicherung und Zählung der Nutzung beruhen auf unseren berechtigten Interessen (Art. 6 Abs. 1 lit. f DSGVO): eine kostenlose App sicher zu betreiben, sie zu verbessern und Werbekunden zu zeigen, wie viel sie genutzt wird. Für die Zählung fragen wir nicht nach einer Einwilligung, weil sie weder Informationen auf deinem Gerät speichert noch dort gespeicherte ausliest (§ 25 TDDDG) und nicht mit dir verknüpft ist.</p></section>
<section><h2>Speicherdauer</h2><p>Zählungen werden nach 13 Monaten automatisch gelöscht. Die Notiz, dass du die Zählung ausgeschaltet hast, bleibt auf deinem Gerät, bis du sie löschst.</p></section>
<section><h2>Deine Rechte</h2><p><strong>Du kannst der Verarbeitung auf Grundlage unserer berechtigten Interessen jederzeit widersprechen (Art. 21 DSGVO)</strong>, am einfachsten mit dem Schalter oben. Außerdem hast du das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit (Art. 15 bis 18 und 20 DSGVO). Schreib dafür an die Adresse oben. Weil die Zählungen keine Kennung tragen, können wir nicht feststellen, ob welche von dir stammen (Art. 11 DSGVO).</p><p>Du kannst dich bei einer Datenschutzaufsichtsbehörde beschweren, zum Beispiel beim Bayerischen Landesamt für Datenschutzaufsicht (BayLDA). Du bist nicht verpflichtet, Daten bereitzustellen.</p><p>Stand: 1. Januar 2027</p></section>`,
  },
];
