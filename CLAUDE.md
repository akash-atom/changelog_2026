# CLAUDE.md

## Project overview

Custom JavaScript for a Webflow page (`changelog_2026`). Published to npm as `@aw-webflow/changelog_2026` and consumed via the jsDelivr CDN.

## Code style

All code in `script.js` must use `var` and ES5 syntax (no `let`/`const`, arrow functions, or template literals) for direct-in-browser compatibility.

## Deployment

1. Push to GitHub
2. Bump version in `package.json`, then `npm publish --access public`
3. jsDelivr serves it at `https://cdn.jsdelivr.net/npm/@aw-webflow/changelog_2026@<version>/script.min.js`
4. Update the `<script>` tag in Webflow to the new version
