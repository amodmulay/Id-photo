import { defineConfig } from "vite";
import { placeKiesel } from "./src/lib/kieselSvg";

export default defineConfig({
  plugins: [{ name: "kiesel", transformIndexHtml: { order: "pre", handler: placeKiesel } }],
});
