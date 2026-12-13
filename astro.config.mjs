import { defineConfig } from 'astro/config';

// To use a custom domain (e.g. https://www.example.com):
//   1. set `site` to the full domain: 'https://www.example.com'
//   2. remove the `base` line (or set it to '/')
// To host under a different GitHub account/repo, change `site` to
// 'https://<user>.github.io' and `base` to '/<repo-name>'.
export default defineConfig({
  site: 'https://himalayan-sports.github.io',
  base: '/himalayan',
});
