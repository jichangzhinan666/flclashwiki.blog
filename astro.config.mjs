import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://flclashwiki.blog',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory',
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark-dimmed',
      wrap: true,
    },
  },
});
