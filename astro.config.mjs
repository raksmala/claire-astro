// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

// .env is not loaded into process.env for this file, so read it the way Vite does.
const env = loadEnv(process.env.NODE_ENV ?? 'production', process.cwd(), 'PUBLIC_');

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // Production URL, used for canonical links. Set PUBLIC_SITE_URL once a domain is chosen.
  ...(env.PUBLIC_SITE_URL ? { site: env.PUBLIC_SITE_URL } : {}),
  // Fully pre-rendered. Cloudflare serves dist/ as static assets; Supabase is called from the
  // browser with the public anon key, so no server code is needed.
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    // Keep the four stylesheets as files; the page is one long document and caches well.
    inlineStylesheets: 'never',
  },
  server: { port: 4321, host: true },
});
