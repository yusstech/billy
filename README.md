# Billy

Billy’s responsive website for everyday payments on WhatsApp. The homepage, service guides, searchable help and informational pages use Vite to generate static HTML. Interactive examples run locally in the browser. WhatsApp actions open a prefilled greeting for the visitor to send.

## Development

Use Node.js 22.12+ or a current LTS release. From the repository root, run

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. The default homepage and `/?style=b` show two illustration directions. The site supports reduced motion.

## Build and verify

```sh
npm run build
npm test
npm run preview
```

The tests use an installed Chrome browser or Playwright Chromium. Run `npx playwright install chromium` if needed. The suite checks keyboard navigation, service interactions, accessibility, responsive layouts, motion and links. WhatsApp navigation is intercepted locally.

The generated `dist/` directory expects hosting at the domain root with directory index support. The preview uses `noindex`.

## Project structure

- `site/` contains the HTML entries, shared layout, styles and interactions.
- `site/public/` contains the web illustrations, fonts and font licenses.
- `scripts/` contains the browser checks and font utilities.

The optional art and cast regeneration commands depend on a separate private design kit. All assets needed to build and test the website are included here.

## Cloudflare Workers

Run `npm run build` from the repository root, then `npx wrangler deploy`. The `billy` Worker serves the generated `dist/` directory as static assets. No Worker script is needed.

To verify the deployment configuration locally without uploading files, run `npx wrangler deploy --dry-run` after the build.
