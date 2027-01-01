// Private analytics dashboard (admin.html). Data comes only from idphoto_stats, which checks the admin itself.
import { createClient, type Session } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "../lib/supabase";
import { bars, h, heatmap, lineChart } from "./charts";
import {
  countryName, deviceName, DOW, fmtInt, fmtNum, fmtPct, funnel, heatGrid, isMissingFn, languageName,
  paperName, rangeFor, RANGES, rangeLabel, ratio, sizeName, summaryText, toCsv, type Count, type Stats,
} from "./format";
import "./admin.css";

const RANGE_KEY = "idphoto-admin-range";
const MISSING = "Apply supabase/migrations/0001_idphoto_events.sql";

/** `data` keeps the range it was loaded for, so old numbers are never shown under a new label. */
export type View = {
  days: number; utc: boolean; loading?: boolean; error?: string;
  data?: { stats: Stats; days: number; tz: string };
};
export type Actions = { range: (days: number) => void; zone: (utc: boolean) => void; refresh: () => void };

export function renderDashboard(root: HTMLElement, view: View, on: Actions): void {
  const focused = (document.activeElement as HTMLElement | null)?.dataset.k;
  const seg = (label: string, cls: string, items: [string, string, boolean, () => void][]) =>
    h("div", { class: `seg ${cls}`, role: "group", "aria-label": label }, ...items.map(([key, text, pressed, click]) =>
      button(text, click, { "aria-pressed": String(pressed), "data-k": key, class: undefined })));
  const controls = h("div", { class: "controls" },
    seg("Range", "", RANGES.map((d) => [`r${d}`, d === 1 ? "1 day" : `${d} days`, view.days === d, () => on.range(d)])),
    button("Refresh", on.refresh, { "data-k": "refresh" }),
    h("span", { class: "muted small", role: "status" }, view.loading && view.data ? "Loading…" : ""));
  const zone = () => seg("Time zone", "small-seg", [
    ["local", "Local time", !view.utc, () => on.zone(false)], ["utc", "UTC", view.utc, () => on.zone(true)],
  ]);
  root.replaceChildren(controls,
    ...(view.error ? [notice(view.error)]
      : view.data ? sections(view.data, zone())
      : [h("p", { class: "muted", role: "status" }, "Loading…")]));
  if (focused) root.querySelector<HTMLElement>(`[data-k="${focused}"]`)?.focus({ preventScroll: true });
}

function sections({ stats, days, tz }: NonNullable<View["data"]>, zone: HTMLElement) {
  const o = stats.overview;
  const empty = () => h("p", { class: "muted small" }, "No data for this range yet.");
  const note = (text: string) => h("p", { class: "muted small" }, text);
  const tiles = (...list: [string, string, string?][]) => h("div", { class: "tiles" }, ...list.map(([label, v, hint]) =>
    h("div", { class: "tile", title: hint }, h("div", { class: "tile-v" }, v), h("div", { class: "label" }, label))));
  const daily = (title: string, a: "visits" | "photos", name: string) =>
    stats.daily.some((d) => d[a] || d.finishes)
      ? lineChart(title, stats.daily.map((d) => d.day), [
        { name, values: stats.daily.map((d) => d[a]) }, { name: "finished", values: stats.daily.map((d) => d.finishes), dashed: true }])
      : empty();
  const group = (title: string, list: Count[], name: (k: string) => string) => h("div", {},
    h("h3", { class: "sub" }, title), bars(title, list.slice(0, 8).map((x) => ({ label: name(x.k), value: x.n }))));
  const steps = funnel(o);

  return [
    section(1, "Audience",
      tiles(["Visits", fmtInt(o.visits)], ["Visits/day", fmtNum(o.visits / days)],
        ["Last 7 days", fmtInt(o.last7), "visits, whatever range is chosen"], ["Last 30 days", fmtInt(o.last30), "visits, whatever range is chosen"],
        ["Photos made", fmtInt(o.finishes), "visits that saved or printed"]),
      note("A visit is one opening of the page. There is no visitor ID, so unique or returning people are not measured."),
      daily("Daily visits and finished", "visits", "visits")),
    section(2, "Engagement",
      tiles(["Photos added", fmtInt(o.photos)], ["Finish rate", fmtPct(ratio(o.finishes, o.visits)), "finishes / visits"],
        ["Sheets saved", fmtInt(o.sheets)], ["Single photos saved", fmtInt(o.singles)], ["Prints", fmtInt(o.prints)]),
      daily("Daily photos added and finished", "photos", "photos")),
    section(3, "ID sizes", ...(stats.sizes.length ? [
      bars("Photos by ID size", stats.sizes.slice(0, 10).map((x) => ({ label: sizeName(x.k), value: x.photos }))),
      h("div", { class: "table-wrap" }, h("table", { class: "tbl" },
        h("thead", {}, h("tr", {}, ...["Size", "Photos", "Finished"].map((t) => h("th", { scope: "col" }, t)))),
        h("tbody", {}, ...stats.sizes.map((x) => h("tr", {},
          h("td", {}, sizeName(x.k)), h("td", {}, fmtInt(x.photos)), h("td", {}, fmtInt(x.finishes))))))),
    ] : [empty()])),
    section(4, "When", zone,
      stats.hours.length ? heatmap(`Visits by weekday and hour (${tz})`, heatGrid(stats.hours), DOW) : empty(),
      note(`Visits by weekday and hour, ${tz}.`)),
    section(5, "Where and what", stats.countries.length ? h("div", { class: "grid2" },
      group("Countries", stats.countries, countryName), group("Languages", stats.languages, languageName),
      group("Device", stats.devices, deviceName), group("Paper", stats.papers, paperName)) : empty()),
    section(6, "Funnel", ...(o.visits ? [
      bars("Funnel", steps.map((x) => ({ label: x.step, value: x.n }))),
      note(steps.slice(1).map((x) => `${x.step}: ${fmtPct(x.ofFirst)} of all, ${fmtPct(x.ofPrev)} of previous`).join(" · ")),
    ] : [empty()])),
    section(7, "Summary", ...summary(stats, days, tz)),
  ];
}

function section(n: number, title: string, ...children: Node[]) {
  return h("section", { class: "asec", style: `--accent: var(--a${n})`, "aria-labelledby": `s${n}` },
    h("h2", { id: `s${n}`, class: "asec-h" }, `${n}. ${title}`), ...children);
}

function summary(stats: Stats, days: number, tz: string) {
  const text = summaryText(stats, days, tz);
  const said = h("span", { class: "muted small", role: "status" });
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); said.textContent = "Copied"; }
    catch { said.textContent = "Could not copy. Select the text above."; }
  };
  const csv = () => {
    const a = h("a", { download: `idphoto-analytics-${rangeLabel(days).replace(" ", "-")}-${new Date().toISOString().slice(0, 10)}.csv` });
    a.href = URL.createObjectURL(new Blob([toCsv(stats)], { type: "text/csv" }));
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return [
    h("pre", { class: "summary" }, text),
    h("div", { class: "actions" }, button("Copy summary", () => void copy()), button("Download CSV", csv), said),
  ];
}

function button(text: string, click: () => void, attrs: Record<string, string | undefined> = {}) {
  const b = h("button", { type: "button", class: "btn", ...attrs }, text);
  b.addEventListener("click", click);
  return b;
}
const notice = (text: string) => h("p", { class: "notice err", role: "status" }, text);

function start(app: HTMLElement) {
  // An expired or used sign-in link comes back with the reason in the URL, which createClient then consumes.
  let badLink = /error_(code|description)=/.test(location.hash);
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
  let user: string | null | undefined; // undefined until the first auth event
  let seq = 0; // only the newest request may draw

  const shell = (right: Node | null, ...children: Node[]) => app.replaceChildren(
    h("main", { class: "screen admin" }, h("div", { class: "admin-measure" },
      h("div", { class: "brand-row" }, h("h1", { class: "brand" }, "Kiesel Snap · Admin"), right), ...children)));
  const signOut = () => button("Sign out", () => void sb.auth.signOut());

  function signIn() {
    const email = h("input", { class: "input", type: "email", required: true, placeholder: "Email", "aria-label": "Email", autocomplete: "email" });
    const send = h("button", { type: "submit", class: "btn solid" }, "Send link");
    const said = h("div", { role: "status" });
    const form = h("form", { class: "row-form" }, email, send);
    if (badLink) said.append(notice("That sign-in link did not work. Ask for a new one."));
    badLink = false;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      send.disabled = true;
      said.replaceChildren();
      const { error } = await sb.auth.signInWithOtp({
        email: email.value.trim(), options: { emailRedirectTo: `${location.origin}/admin`, shouldCreateUser: false },
      });
      send.disabled = false;
      if (error) said.replaceChildren(notice("Could not send the link. Try again."));
      else { form.remove(); said.replaceChildren(h("p", {}, "Check your email for the sign-in link.")); }
    });
    shell(null, h("h2", { class: "sec" }, "Sign in"), form, said);
  }

  function dashboard() {
    const root = h("div");
    shell(signOut(), root);
    let days = 30;
    try { const saved = Number(localStorage.getItem(RANGE_KEY)); if (RANGES.includes(saved)) days = saved; } catch { /* storage blocked */ }
    const view: View = { days, utc: false };
    const actions: Actions = {
      range: (d) => { try { localStorage.setItem(RANGE_KEY, String(d)); } catch { /* storage blocked */ } view.days = d; void load(); },
      zone: (utc) => { view.utc = utc; void load(); },
      refresh: () => void load(),
    };
    async function load() {
      const mine = ++seq;
      const { days, utc } = view;
      const tz = utc ? "UTC" : Intl.DateTimeFormat().resolvedOptions().timeZone;
      const { from, to } = rangeFor(days, Date.now(), utc);
      view.loading = true; view.error = undefined;
      renderDashboard(root, view, actions);
      const { data, error } = await sb.rpc("idphoto_stats", { p_from: from, p_to: to, p_tz: tz });
      if (mine !== seq) return;
      view.loading = false;
      if (error || !data) {
        view.data = undefined;
        view.error = error && isMissingFn(error) ? MISSING : `Could not load: ${error?.message ?? "empty answer"}`;
      } else view.data = { stats: data as Stats, days, tz };
      renderDashboard(root, view, actions);
    }
    void load();
  }

  async function apply(session: Session | null) {
    const id = session?.user.id ?? null;
    if (id === user) return; // token refresh or tab focus: keep what is on screen
    user = id;
    seq++;
    if (!session) return signIn();
    shell(signOut(), h("p", { class: "muted", role: "status" }, "Checking access…"));
    const { data, error } = await sb.rpc("is_admin");
    if (id !== user) return;
    if (error) {
      shell(signOut(), notice(isMissingFn(error) ? MISSING : `Could not check access: ${error.message}`));
    } else if (data !== true) {
      shell(signOut(), h("h2", { class: "sec" }, "Not authorised"),
        h("p", { class: "muted small", role: "status" }, `Signed in as ${session.user.email}. This account is not an admin.`));
    } else dashboard();
  }

  shell(null, h("p", { class: "muted", role: "status" }, "Loading…"));
  // Calling Supabase inside this callback can deadlock the auth lock, so step out of it first.
  sb.auth.onAuthStateChange((_e, session) => { setTimeout(() => void apply(session), 0); });
}

const app = document.getElementById("app");
if (app) start(app);
