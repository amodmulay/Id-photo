import { defineConfig } from "vite";

// Three separate pages, so the app itself never loads the dashboard's code or gets its wider CSP.
export default defineConfig({
  build: { rollupOptions: { input: ["index.html", "privacy.html", "admin.html"] } },
});
