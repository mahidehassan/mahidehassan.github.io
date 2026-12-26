import react from "@astrojs/react";
import { defineConfig, fontProviders } from "astro/config";
import { site } from "./src/content/site.ts";

export default defineConfig({
  site: site.url,
  trailingSlash: "always",
  integrations: [react()],
  devToolbar: { enabled: false },
  // For these browsers the build adds the -webkit- names that Safari 17 still needs for the blur behind the menu.
  vite: { build: { cssTarget: ["chrome111", "edge111", "firefox111", "safari16.4"] } },
  // Both fonts are downloaded at build time and served from this site. Their fallbacks are drawn up in src/styles/globals.scss.
  fonts: [
    {
      name: "Figtree", cssVariable: "--font", provider: fontProviders.google(),
      weights: ["300 900"], styles: ["normal"], subsets: ["latin", "latin-ext"], display: "swap",
      fallbacks: ["Figtree Fallback"], optimizedFallbacks: false,
    },
    {
      name: "Marcellus", cssVariable: "--heading", provider: fontProviders.google(),
      weights: [400], styles: ["normal"], subsets: ["latin", "latin-ext"], display: "swap",
      fallbacks: ["Marcellus Fallback"], optimizedFallbacks: false,
    },
  ],
});
