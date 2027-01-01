import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";
import { placeKiesel } from "./src/lib/kieselSvg";
import { renderAll, sitemap } from "./src/pages/render";

/** The landing pages: static HTML from src/pages, with the app's own Content-Security-Policy. */
function landingPages(): Plugin {
  const files = () => {
    const csp = readFileSync("index.html", "utf8").match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1];
    if (!csp) throw new Error("index.html has no Content-Security-Policy");
    return renderAll(readFileSync("src/pages/pages.css", "utf8"), csp);
  };
  return {
    name: "landing-pages",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const html = files().get(`${(req.url ?? "").split("?")[0].slice(1)}.html`);
        if (!html) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.end(html);
      });
    },
    generateBundle() {
      for (const [fileName, source] of files()) this.emitFile({ type: "asset", fileName, source });
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: sitemap() });
    },
  };
}

export default defineConfig({
  plugins: [{ name: "kiesel", transformIndexHtml: { order: "pre", handler: placeKiesel } }, landingPages()],
  // separate pages, so the app itself never loads the dashboard's code or gets its wider CSP
  build: { rollupOptions: { input: ["index.html", "privacy.html", "admin.html"] } },
});
