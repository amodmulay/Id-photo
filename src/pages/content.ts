/** Copy for the landing pages (issue 14). Rules for editing:
    - One intent per page; size, head height and background belong in the first paragraph.
    - Never promise that an authority accepts a photo, and never offer German passport, Personalausweis or eAT photos.
    - Claims about rules need an official source in `sources`; `CHECKED` is when they were last read. */

export type Lang = "de" | "en";
export const CHECKED = "2026-12-29";

export interface Section { h: string; p?: string[]; list?: string[] }
export interface Page {
  path: string;
  /** Short name for links from other pages. */
  link: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  /** Shown right under the first paragraph, above the button. */
  notice?: string;
  cta: string;
  sections: Section[];
  faq: [q: string, a: string][];
}
export interface Topic {
  id: string;
  /** Preset the button opens and the drawing shows. */
  preset: string;
  sources: [label: string, url: string][];
  de: Page;
  en: Page;
}

const DIGITAL_DE = "Nicht für Reisepass, Personalausweis oder elektronischen Aufenthaltstitel (eAT): Dafür brauchst du seit Mai 2025 ein digitales Foto, das direkt in der Behörde oder bei einem zertifizierten Fotodienst entsteht. Selbst gemachte Fotos werden nicht angenommen.";
const DIGITAL_EN = "Not for a German passport, Personalausweis or residence permit card (eAT). Since May 2025 those need a digital photo taken at the office or by a certified photo provider. Photos you make yourself are not accepted.";

const SRC_EAT: [string, string] = ["Landesamt für Einwanderung Berlin", "https://www.berlin.de/einwanderung/ueber-uns/aktuelles/artikel.1541531.php"];
const SRC_VZ: [string, string] = ["Verbraucherzentrale NRW", "https://www.verbraucherzentrale.nrw/node/108147"];
const SRC_LICENCE: [string, string] = ["Landkreis Tübingen: Führerschein", "https://www.kreis-tuebingen.de/bauen_verkehr/verkehr/feb/lichtbild+fuer+den+fuehrerschein"];
const SRC_FEV: [string, string] = ["§ 21 FeV", "https://www.gesetze-im-internet.de/fev_2010/__21.html"];
const SRC_VISA: [string, string] = ["Auswärtiges Amt: visa photo (PDF)", "https://polen.diplo.de/resource/blob/486502/58f8976829936d761e5fea25f43acdc5/visa-foto-en-data.pdf"];

const STEPS_DE: Section = { h: "So geht’s", list: [
  "Foto auswählen oder mit der Kamera aufnehmen.",
  "Die App findet dein Gesicht und richtet den Ausschnitt aus. Du kannst alles von Hand anpassen.",
  "Einzelfoto speichern oder einen Druckbogen erstellen. Auf 10 × 15 cm passen acht Fotos in 35 × 45 mm.",
] };
const STEPS_EN: Section = { h: "How it works", list: [
  "Choose a photo or take one with your camera.",
  "The app finds your face and lines up the crop. You can adjust everything by hand.",
  "Save the single photo or a print sheet. Eight 35 × 45 mm photos fit on 10 × 15 cm paper.",
] };
const PRIVATE_DE: [string, string] = ["Wird mein Foto hochgeladen?", "Nein. Zuschnitt, Gesichtserkennung und Druckbogen laufen in deinem Browser. Dein Foto verlässt dein Gerät erst, wenn du es selbst speicherst und weitergibst."];
const PRIVATE_EN: [string, string] = ["Is my photo uploaded?", "No. Cropping, face detection and the print sheet all run in your browser. Your photo leaves your device only if you save it and pass it on yourself."];
const PRINT_DE = "Drucke den Bogen auf Fotopapier und in Originalgröße (100 %, nicht „an Seite anpassen“). Auf 10 × 15 cm liegen die Fotos nah am Rand, deshalb brauchst du randlosen Druck oder ein Fotolabor.";
const PRINT_EN = "Print the sheet on photo paper at actual size (100%, not “fit to page”). On 10 × 15 cm paper the photos sit close to the edge, so use borderless printing or a photo lab.";

export const topics: Topic[] = [
  {
    id: "home", preset: "schengen", sources: [SRC_VZ, SRC_EAT, SRC_LICENCE],
    de: {
      path: "/de", link: "Übersicht",
      title: "Visum-, Führerschein- und Bewerbungsfotos selbst machen | Kiesel Snap",
      description: "Fotos für Visum, Führerschein, Bewerbung und Firmen- oder Schülerausweis im Browser zuschneiden und ausdrucken. Dein Foto wird nie hochgeladen.",
      h1: "Das richtige Fotoformat, ohne Upload",
      lede: "Schneide dein Foto für Visum, Führerschein, Bewerbung oder Firmen- und Schülerausweis auf die passende Größe zu und drucke es als Bogen. Kostenlos und ohne Konto.",
      notice: DIGITAL_DE, cta: "Foto zuschneiden",
      sections: [
        { h: "Dafür ist Kiesel Snap gedacht", list: [
          "Visum: Schengen 35 × 45 mm, USA 2 × 2 Zoll, Indien 2 × 2 Zoll",
          "Führerschein: 35 × 45 mm, ausgedruckt",
          "Bewerbung: 45 × 60 mm oder ein anderes Format deiner Wahl im Lebenslauf",
          "Firmen- und Schülerausweis: meist 35 × 45 mm, frag am besten vorher nach",
        ] },
        STEPS_DE,
        { h: "Warum ohne Upload?", p: ["Ein Ausweisfoto ist ein biometrisches Bild von dir. Es muss nicht auf einem fremden Server liegen, nur um zugeschnitten zu werden. Kiesel Snap erledigt das auf deinem Gerät."] },
      ],
      faq: [
        ["Wird mein Foto sicher angenommen?", "Das kann dir keine App versprechen. Kiesel Snap hilft bei Größe, Kopfhöhe und Ausrichtung. Ob Licht, Schärfe und Gesichtsausdruck passen, entscheidet die Stelle, bei der du das Foto abgibst."],
        PRIVATE_DE,
        ["Was kostet das?", "Nichts. Du brauchst auch kein Konto."],
      ],
    },
    en: {
      path: "/en", link: "Overview",
      title: "Make visa, driving licence and CV photos at home | Kiesel Snap",
      description: "Crop and print photos for visas, the German driving licence, job applications and company or school ID in your browser. Your photo is never uploaded.",
      h1: "The right photo size, with no upload",
      lede: "Crop your photo to the size you need for a visa, a German driving licence, a job application or a company or school ID, then print a sheet of copies. Free, with no account.",
      notice: DIGITAL_EN, cta: "Crop a photo",
      sections: [
        { h: "What Kiesel Snap is for", list: [
          "Visas: Schengen 35 × 45 mm, US 2 × 2 in, India 2 × 2 in",
          "German driving licence: 35 × 45 mm, printed",
          "Job applications in Germany: 45 × 60 mm, a common size on a CV",
          "Company and school ID: usually 35 × 45 mm, but ask first",
        ] },
        STEPS_EN,
        { h: "Why no upload?", p: ["An ID photo is a biometric picture of you. It does not need to sit on someone else’s server just to be cropped. Kiesel Snap does the work on your device."] },
      ],
      faq: [
        ["Is my photo guaranteed to be accepted?", "No app can promise that. Kiesel Snap helps with size, head height and alignment. Whether the light, sharpness and expression are right is up to the office you give the photo to."],
        PRIVATE_EN,
        ["What does it cost?", "Nothing, and you do not need an account."],
      ],
    },
  },
  {
    id: "visa", preset: "schengen", sources: [SRC_VISA, SRC_EAT],
    de: {
      path: "/visum-foto", link: "Schengen-Visum",
      title: "Visum-Foto 35 × 45 mm selbst machen (Schengen) | Kiesel Snap",
      description: "Schengen-Visumfoto: 35 × 45 mm, Gesichtshöhe 32–36 mm, heller Hintergrund. Im Browser zuschneiden und drucken, ohne Upload.",
      h1: "Foto fürs Schengen-Visum",
      lede: "Das Foto für ein Schengen-Visum ist 35 × 45 mm groß. Das Gesicht ist vom Kinn bis zum oberen Kopfende 32 bis 36 mm hoch, der Hintergrund einfarbig und hell, am besten neutral grau.",
      notice: DIGITAL_DE, cta: "Visumfoto zuschneiden",
      sections: [
        { h: "Das sollte auf dem Foto stimmen", list: [
          "Blick gerade in die Kamera, neutraler Ausdruck, Mund geschlossen",
          "Augen offen und gut sichtbar, keine Spiegelung in der Brille",
          "Gleichmäßiges Licht, keine Schatten im Gesicht oder dahinter",
          "Hintergrund, der sich von Gesicht und Haaren abhebt",
        ] },
        STEPS_DE,
        { h: "Drucken", p: [PRINT_DE, "Die deutschen Auslandsvertretungen nennen hochwertiges Papier und mindestens 600 dpi Druckauflösung. Ein Fotolabor ist dafür die sichere Wahl."] },
      ],
      faq: [
        ["Nimmt das Konsulat ein selbst gemachtes Foto an?", "Das entscheidet das Konsulat oder das Visazentrum. Die Maße sind im Schengen-Raum gleich, aber jedes Land kann eigene Hinweise haben. Lies vor dem Termin die Seite der Stelle, bei der du den Antrag stellst."],
        ["Gilt das auch für meinen Aufenthaltstitel in Deutschland?", "Nein. Für den elektronischen Aufenthaltstitel (eAT) brauchst du ein digitales Foto aus der Behörde oder von einem zertifizierten Fotodienst."],
        ["Soll ich den Hintergrund ersetzen lassen?", "Besser ist ein Foto vor einer hellen, glatten Wand. Die Funktion ist ein Notbehelf, und manche Stellen lehnen bearbeitete Fotos ab."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/schengen-visa-photo", link: "Schengen visa",
      title: "Schengen visa photo, 35 × 45 mm, made at home | Kiesel Snap",
      description: "Schengen visa photo: 35 × 45 mm, face height 32–36 mm, light background. Crop and print it in your browser with no upload.",
      h1: "Schengen visa photo",
      lede: "A Schengen visa photo is 35 × 45 mm. The face measures 32 to 36 mm from the chin to the top of the head, and the background is plain and light, ideally neutral grey.",
      notice: DIGITAL_EN, cta: "Crop a visa photo",
      sections: [
        { h: "What the photo needs", list: [
          "Look straight at the camera with a neutral expression and a closed mouth",
          "Eyes open and clearly visible, with no reflections in glasses",
          "Even light, with no shadows on or behind your face",
          "A background that stands out from your face and hair",
        ] },
        STEPS_EN,
        { h: "Printing", p: [PRINT_EN, "German missions ask for high-quality paper and a print resolution of at least 600 dpi. A photo lab is the safe choice."] },
      ],
      faq: [
        ["Will the consulate accept a photo I made myself?", "That is up to the consulate or visa centre. The size is the same across the Schengen area, but each country can add its own notes. Read the page of the office you are applying to before your appointment."],
        ["Can I use it for my residence permit in Germany?", "No. The electronic residence permit (eAT) needs a digital photo from the office or a certified photo provider."],
        ["Should I replace the background?", "It is better to stand in front of a light, plain wall. The feature is a fallback, and some offices reject edited photos."],
        PRIVATE_EN,
      ],
    },
  },
  {
    id: "us", preset: "us",
    sources: [["US State Department: photo requirements", "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos.html"], ["US State Department: photo composition", "https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/photos/photo-composition-template.html"]],
    de: {
      path: "/us-visa-foto-2x2", link: "US-Visum",
      title: "US-Visum-Foto 2 × 2 Zoll (51 × 51 mm) erstellen | Kiesel Snap",
      description: "US-Visumfoto: 2 × 2 Zoll, Kopfhöhe 25–35 mm, weißer Hintergrund, 600 × 600 Pixel. Im Browser zuschneiden, ohne Upload.",
      h1: "US-Visum-Foto, 2 × 2 Zoll",
      lede: "Das Foto für ein US-Visum ist quadratisch: 2 × 2 Zoll, also rund 51 × 51 mm. Der Kopf ist 25 bis 35 mm hoch, die Augen liegen 28 bis 35 mm über dem unteren Rand, und der Hintergrund ist weiß oder fast weiß.",
      notice: "Ein deutsches Passbild in 35 × 45 mm passt nicht. Und: Das US-Außenministerium verbietet Fotos, die dein Aussehen digital verändern. Nimm das Foto vor einer weißen Wand auf und lass den Hintergrund, wie er ist.",
      cta: "US-Visum-Foto zuschneiden",
      sections: [
        { h: "Das verlangt das US-Außenministerium", list: [
          "Nicht älter als sechs Monate",
          "Weißer oder fast weißer, glatter Hintergrund",
          "Keine Brille, außer in seltenen medizinischen Fällen mit Attest",
          "Digital: quadratisch, 600 × 600 bis 1200 × 1200 Pixel",
        ] },
        { h: "Digital oder gedruckt", p: ["Speichere das Einzelfoto als JPEG. Es hat 600 × 600 Pixel und höchstens 240 KB, das ist auch die Grenze für die Green-Card-Lotterie.", "Brauchst du es auf Papier, erstelle einen Bogen. " + PRINT_DE] },
      ],
      faq: [
        ["Wird das Foto sicher angenommen?", "Nein, das kann niemand vorab zusagen. Die Botschaft oder das Konsulat entscheidet und kann ein neues Foto verlangen."],
        ["Gilt das Format auch für den US-Pass?", "Größe und Kopfhöhe sind gleich. Lies trotzdem die Hinweise für den Pass, dort gelten eigene Regeln für die Abgabe."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/us-visa-photo-2x2", link: "US visa",
      title: "US visa photo, 2 × 2 inches (51 × 51 mm) | Kiesel Snap",
      description: "US visa photo: 2 × 2 in, head height 25–35 mm, white background, 600 × 600 pixels. Crop it in your browser with no upload.",
      h1: "US visa photo, 2 × 2 inches",
      lede: "A US visa photo is square: 2 × 2 inches, about 51 × 51 mm. The head is 25 to 35 mm high (1 to 1 3/8 in), the eyes sit 28 to 35 mm above the bottom edge, and the background is white or off-white.",
      notice: "A 35 × 45 mm European photo does not fit. The US State Department also bans photos that are digitally altered to change your appearance, so take yours in front of a white wall and leave the background as it is.",
      cta: "Crop a US visa photo",
      sections: [
        { h: "What the US State Department asks for", list: [
          "Taken within the last six months",
          "Plain white or off-white background",
          "No glasses, except in rare medical cases with a signed statement",
          "Digital: square, 600 × 600 to 1200 × 1200 pixels",
        ] },
        { h: "Digital or printed", p: ["Save the single photo as a JPEG. It is 600 × 600 pixels and no larger than 240 kB, which is also the limit for the Diversity Visa lottery.", "If you need it on paper, make a sheet. " + PRINT_EN] },
      ],
      faq: [
        ["Is the photo guaranteed to be accepted?", "No, nobody can promise that in advance. The embassy or consulate decides and can ask for a new photo."],
        ["Is a US passport photo the same?", "The size and head height are the same. Read the passport instructions as well, because they have their own rules for handing the photo in."],
        PRIVATE_EN,
      ],
    },
  },
  {
    id: "india", preset: "in",
    sources: [["Embassy of India, Berlin: passport photos (PDF)", "https://indianembassyberlin.gov.in/pdf/Guidelines-for-ICAO-Compliant-Photographs-and-documents-for-Passport-Application_new.pdf"], ["Consulate General of India, Munich", "https://www.cgimunich.gov.in/pages/NDg0"], ["OCI Services: FAQ", "https://ociservices.gov.in/onlineOCI/faq"], ["Indian Visa Online: photo upload (PDF)", "https://indianvisaonline.gov.in/visa/VSS_IMAGE.pdf"]],
    de: {
      path: "/indien-passfoto", link: "Indien: Pass, Visum, OCI",
      title: "Indien-Passfoto: Pass 35 × 45 mm, Visum und OCI 51 × 51 mm | Kiesel Snap",
      description: "Indischer Pass: 35 × 45 mm und 630 × 810 Pixel. Visum und OCI: quadratisch, 51 × 51 mm. Im Browser zuschneiden, ohne Upload.",
      h1: "Fotos für indischen Pass, Visum und OCI",
      lede: "Für den indischen Pass brauchst du ein Foto in 35 × 45 mm, digital 630 × 810 Pixel, auf dem das Gesicht 80 bis 85 % einnimmt, vor weißem Hintergrund. Für Visum und OCI-Karte ist das Foto quadratisch, 51 × 51 mm.",
      notice: "Ältere Anleitungen nennen auch für den Pass 51 × 51 mm. Für Passanträge verlangen die indischen Vertretungen inzwischen 630 × 810 Pixel. Prüfe vor dem Antrag die Seite deiner Botschaft oder deines Konsulats.",
      cta: "Foto für den indischen Pass zuschneiden",
      sections: [
        { h: "Welches Format wofür?", list: [
          "Pass: 630 × 810 Pixel zum Hochladen, 35 × 45 mm gedruckt, weißer Hintergrund",
          "Visum: quadratisch, JPEG mit 10 bis 300 KB, 350 bis 1000 Pixel Kantenlänge",
          "OCI: quadratisch, JPEG bis 200 KB, 200 bis 900 Pixel Kantenlänge, heller, aber nicht weißer Hintergrund",
        ], p: ["In der App gibt es für jeden der drei Fälle eine eigene Auswahl. Das gespeicherte JPEG hat die passende Pixelzahl und bleibt bei Visum und OCI unter der Höchstgröße."] },
        { h: "Nicht bearbeiten", p: ["Die Botschaft in Berlin verlangt für den Pass Fotos, die nicht per Software verändert wurden. Nimm das Foto vor einer glatten Wand auf und lass den Hintergrund nicht ersetzen."] },
        { h: "Drucken", p: ["Das Konsulat in München lehnt Computerausdrucke ab und verlangt Fotopapier. Lass den Bogen deshalb im Fotolabor drucken, in Originalgröße."] },
      ],
      faq: [
        ["Wird mein Foto sicher angenommen?", "Das können wir nicht zusagen. Das Konsulat oder das Portal prüft das Foto und kann es ablehnen."],
        ["Kann ich ein deutsches Passbild nehmen?", "Die Größe stimmt für den Pass, aber meist ist der Hintergrund grau und das Gesicht zu klein. Für Visum und OCI passt es nicht."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/indian-passport-photo", link: "India: passport, visa, OCI",
      title: "Indian passport photo 35 × 45 mm, visa and OCI 51 × 51 mm | Kiesel Snap",
      description: "Indian passport: 35 × 45 mm and 630 × 810 pixels. Visa and OCI: square, 51 × 51 mm. Crop yours in your browser with no upload.",
      h1: "Photos for an Indian passport, visa or OCI card",
      lede: "An Indian passport application needs a 35 × 45 mm photo, 630 × 810 pixels as a file, with the face filling 80 to 85% and a white background. For a visa or OCI card the photo is square, 51 × 51 mm.",
      notice: "Older guides give 51 × 51 mm for passports too. Indian missions now ask for 630 × 810 pixels for passport applications. Check the page of your embassy or consulate before you apply.",
      cta: "Crop an Indian passport photo",
      sections: [
        { h: "Which format for what?", list: [
          "Passport: 630 × 810 pixels to upload, 35 × 45 mm printed, white background",
          "Visa: square JPEG of 10 to 300 KB, 350 to 1000 pixels per side",
          "OCI: square JPEG up to 200 KB, 200 to 900 pixels per side, light but not white background",
        ], p: ["The app has a separate choice for each of the three. The saved JPEG has the right pixel count and, for visa and OCI, stays under the size limit."] },
        { h: "Do not edit the photo", p: ["The embassy in Berlin asks for passport photos that have not been altered by software. Stand in front of a plain wall and do not replace the background."] },
        { h: "Printing", p: ["The consulate in Munich rejects computer prints and asks for photo paper, so have the sheet printed at a photo lab, at actual size."] },
      ],
      faq: [
        ["Is my photo guaranteed to be accepted?", "We cannot promise that. The consulate or the upload portal checks the photo and can reject it."],
        ["Can I use a German passport photo?", "The size is right for the passport, but the background is usually grey and the face too small. It does not fit for a visa or OCI card."],
        PRIVATE_EN,
      ],
    },
  },
  {
    id: "licence", preset: "licence", sources: [SRC_LICENCE, SRC_FEV, SRC_VZ],
    de: {
      path: "/fuehrerschein-foto", link: "Führerschein",
      title: "Führerschein-Foto 35 × 45 mm selbst machen und drucken | Kiesel Snap",
      description: "Der Führerschein braucht weiterhin ein gedrucktes biometrisches Foto: 35 × 45 mm, Gesichtshöhe 32–36 mm. Im Browser zuschneiden, ohne Upload.",
      h1: "Foto für den Führerschein",
      lede: "Für den Führerschein brauchst du ein gedrucktes biometrisches Foto in 35 × 45 mm. Das Gesicht ist 32 bis 36 mm hoch, der Hintergrund einfarbig und hell, am besten neutral grau.",
      notice: "Der Führerschein ist die Ausnahme: Hier zählt weiterhin das Foto auf Papier. Für Reisepass, Personalausweis und Aufenthaltstitel (eAT) werden selbst gemachte Fotos nicht angenommen.",
      cta: "Führerschein-Foto zuschneiden",
      sections: [
        { h: "Papier statt QR-Code", p: ["Die digitalen Passfotos mit Code, die es seit Mai 2025 im Fotostudio und in Drogerien gibt, helfen beim Führerschein nicht. Die Fahrerlaubnisbehörde braucht ein normales, ausgedrucktes Foto."] },
        { h: "Das sollte auf dem Foto stimmen", list: [
          "Blick gerade in die Kamera, neutraler Ausdruck, Mund geschlossen",
          "Augen offen und gut sichtbar",
          "Gleichmäßiges Licht, keine Schatten",
          "Scharfes Bild auf Fotopapier, ohne Knicke",
        ] },
        STEPS_DE,
        { h: "Drucken", p: [PRINT_DE] },
      ],
      faq: [
        ["Nimmt die Behörde ein selbst gemachtes Foto an?", "Das Foto muss die Vorgaben der Passverordnung erfüllen, und die Behörde vor Ort entscheidet. Frag im Zweifel vorher bei deiner Fahrerlaubnisbehörde nach."],
        ["Kann ich die übrigen Fotos für den Personalausweis nehmen?", "Nein. Dafür geht nur ein digitales Foto aus der Behörde oder von einem zertifizierten Fotodienst."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/german-driving-licence-photo", link: "German driving licence",
      title: "German driving licence photo (Führerschein), 35 × 45 mm | Kiesel Snap",
      description: "The German driving licence still needs a printed biometric photo: 35 × 45 mm, face height 32–36 mm. Crop it in your browser with no upload.",
      h1: "Photo for a German driving licence",
      lede: "For a German driving licence (Führerschein) you need a printed biometric photo of 35 × 45 mm. The face is 32 to 36 mm high, and the background is plain and light, ideally neutral grey.",
      notice: "The driving licence is the exception: it still uses a photo on paper. For a German passport, Personalausweis or residence permit card (eAT), photos you make yourself are not accepted.",
      cta: "Crop a driving licence photo",
      sections: [
        { h: "Paper, not a QR code", p: ["The digital passport photos with a code that studios and drugstores have offered since May 2025 do not work for the driving licence. The licensing office (Fahrerlaubnisbehörde) needs an ordinary printed photo."] },
        { h: "What the photo needs", list: [
          "Look straight at the camera with a neutral expression and a closed mouth",
          "Eyes open and clearly visible",
          "Even light, with no shadows",
          "A sharp print on photo paper, with no creases",
        ] },
        STEPS_EN,
        { h: "Printing", p: [PRINT_EN] },
      ],
      faq: [
        ["Will the office accept a photo I made myself?", "The photo has to meet the rules of the German passport regulation (Passverordnung), and your local office decides. If in doubt, ask your Fahrerlaubnisbehörde first."],
        ["Can I use the spare photos for a Personalausweis?", "No. That needs a digital photo from the office or a certified photo provider."],
        PRIVATE_EN,
      ],
    },
  },
  {
    id: "job", preset: "job", sources: [["Bundesagentur für Arbeit: Bewerbungsunterlagen", "https://www.arbeitsagentur.de/bildung/bewerbung/bewerbungsunterlagen"]],
    de: {
      path: "/bewerbungsfoto", link: "Bewerbung",
      title: "Bewerbungsfoto zuschneiden, 45 × 60 mm | Kiesel Snap",
      description: "Bewerbungsfoto im gängigen Format 45 × 60 mm zuschneiden und als JPEG speichern oder drucken. Im Browser, ohne Upload.",
      h1: "Bewerbungsfoto zuschneiden",
      lede: "Für Bewerbungsfotos gibt es keine vorgeschriebene Größe. Gängig sind 45 × 60 mm im Hochformat. Kopfhöhe und Hintergrund sind frei, ein ruhiger, heller Hintergrund passt fast immer.",
      cta: "Bewerbungsfoto zuschneiden",
      sections: [
        { h: "Gutes Foto, passendes Format", p: ["Die Bundesagentur für Arbeit empfiehlt ein Foto aus dem Fotostudio und rät von Handy-Selfies und Passbildern ab. Kiesel Snap ersetzt kein Studio. Es bringt ein gutes Porträt auf das richtige Format, auch wenn du nur die Datei hast."] },
        { h: "Tipps", list: [
          "Lass die Aufnahme von jemand anderem machen, bei Tageslicht und auf Augenhöhe",
          "Zieh an, was du auch zum Vorstellungsgespräch tragen würdest",
          "Ein freundlicher Ausdruck ist erwünscht, die Regeln für Passbilder gelten hier nicht",
          "Speichere das Foto als JPEG und füge es in den Lebenslauf oder aufs Deckblatt ein",
        ] },
      ],
      faq: [
        ["Muss ein Foto in die Bewerbung?", "Nein, ein Bewerbungsfoto ist keine Pflicht. In vielen Branchen ist es in Deutschland aber noch üblich."],
        ["Darf ich ein Foto aus dem Studio zuschneiden?", "Oft ja, aber das hängt davon ab, welche Rechte du mit dem Foto bekommen hast. Frag im Zweifel im Studio nach."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/job-application-photo-germany", link: "Job application",
      title: "CV photo for Germany (Bewerbungsfoto), 45 × 60 mm | Kiesel Snap",
      description: "Crop a photo for a German job application to the common 45 × 60 mm format, then save it as a JPEG or print it. In your browser, with no upload.",
      h1: "Photo for a German job application",
      lede: "There is no official size for a German application photo (Bewerbungsfoto). A portrait format of 45 × 60 mm is common. Head height and background are up to you, and a calm, light background almost always works.",
      cta: "Crop an application photo",
      sections: [
        { h: "A good photo in the right format", p: ["The German employment agency recommends a studio photo and advises against phone selfies and passport photos. Kiesel Snap does not replace a studio. It brings a good portrait to the right format, even if all you have is the file."] },
        { h: "Tips", list: [
          "Ask someone else to take the photo, in daylight and at eye level",
          "Wear what you would wear to the interview",
          "A friendly expression is welcome, because passport photo rules do not apply here",
          "Save the photo as a JPEG and place it on your CV or cover page",
        ] },
      ],
      faq: [
        ["Do I have to include a photo?", "No, an application photo is not mandatory. In many industries in Germany it is still common, though."],
        ["May I crop a photo from a studio?", "Often yes, but it depends on the rights you received with the photo. If in doubt, ask the studio."],
        PRIVATE_EN,
      ],
    },
  },
  {
    id: "passbild", preset: "licence", sources: [SRC_VZ, SRC_EAT, SRC_LICENCE, SRC_VISA],
    de: {
      path: "/passbild-35x45", link: "Passbild 35 × 45 prüfen",
      title: "Passbild 35 × 45 mm: Maße prüfen, wo es noch gilt | Kiesel Snap",
      description: "Biometrisches Format 35 × 45 mm, Gesichtshöhe 32–36 mm: Maße am eigenen Foto prüfen. Nicht für Reisepass, Personalausweis oder eAT.",
      h1: "Passbild 35 × 45 mm: erst prüfen, dann drucken",
      lede: "Das biometrische Format ist 35 × 45 mm groß, mit 32 bis 36 mm Gesichtshöhe und einem einfarbigen, hellen Hintergrund. Hier kannst du ausprobieren, ob dein Foto in dieses Format passt.",
      notice: DIGITAL_DE, cta: "Maße am Foto prüfen",
      sections: [
        { h: "Wo du das Format auf Papier noch brauchst", list: [
          "Führerschein",
          "Visumantrag, zum Beispiel für den Schengen-Raum",
          "Firmen-, Vereins- oder Schülerausweis, wenn die Stelle dieses Format nennt",
        ] },
        { h: "Was du hier prüfen kannst", p: ["Die App legt Hilfslinien für Kinn, Kopfende und Gesichtsoval über dein Foto. So siehst du, ob das Gesicht groß genug ist und ob genug Rand bleibt.", "Sie prüft nicht, ob Schärfe, Licht, Ausdruck oder Hintergrund den Vorgaben entsprechen, und sie stellt keine Bescheinigung aus."] },
      ],
      faq: [
        ["Kann ich damit einen Reisepass oder Personalausweis beantragen?", "Nein. Dafür brauchst du ein digitales Foto, das in der Behörde oder bei einem zertifizierten Fotodienst entsteht und sicher übermittelt wird."],
        ["Kann ich die Datei per E-Mail ans Bürgeramt schicken?", "Nein. Das Foto muss über einen gesicherten Weg von der Behörde selbst oder vom Fotodienst kommen."],
        PRIVATE_DE,
      ],
    },
    en: {
      path: "/en/photo-35x45", link: "Check a 35 × 45 photo",
      title: "35 × 45 mm photo: check the size and where it is valid | Kiesel Snap",
      description: "Biometric format 35 × 45 mm, face height 32–36 mm: check your own photo against it. Not for a German passport, Personalausweis or eAT.",
      h1: "35 × 45 mm photo: check first, then print",
      lede: "The biometric format is 35 × 45 mm, with a face height of 32 to 36 mm and a plain, light background. Here you can try whether your photo fits it.",
      notice: DIGITAL_EN, cta: "Check a photo",
      sections: [
        { h: "Where Germany still uses it on paper", list: [
          "Driving licence (Führerschein)",
          "Visa applications, for example for the Schengen area",
          "Company, club or school ID, if the issuer asks for this format",
        ] },
        { h: "What you can check here", p: ["The app lays guides for the chin, the top of the head and the face oval over your photo, so you can see whether the face is large enough and has enough space around it.", "It does not check whether sharpness, light, expression or background meet the rules, and it does not issue any certificate."] },
      ],
      faq: [
        ["Can I use it to apply for a German passport or Personalausweis?", "No. You need a digital photo that is taken at the office or by a certified photo provider and sent over a secure channel."],
        ["Can I email the file to the Bürgeramt?", "No. The photo has to come over a secure channel from the office itself or from the photo provider."],
        PRIVATE_EN,
      ],
    },
  },
];
