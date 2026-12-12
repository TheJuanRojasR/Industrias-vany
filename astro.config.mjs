// @ts-check
import { defineConfig } from "astro/config";
import { env } from "node:process";
import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";

const SITE_URL = env.SITE_URL ?? "https://industriasvany.com";
const rawBase = env.BASE_PATH ?? "/";
// Normalize to exactly one leading and trailing slash.
const normalizedBase = rawBase.replace(/^\/+|\/+$/g, "");
const BASE_PATH = normalizedBase ? `/${normalizedBase}/` : "/";

export default defineConfig({
  site: SITE_URL,
  base: BASE_PATH,
  trailingSlash: "always",
  // Dedicated ports to avoid conflicts with other local Astro projects.
  server: ({ command }) => ({
    port: command === "dev" ? 4400 : 4401,
  }),
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
