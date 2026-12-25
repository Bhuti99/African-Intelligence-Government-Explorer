# African Intelligence – Government Explorer

An independent, mobile-first civic information project to help people understand South African government, public institutions, citizen services and accountability routes.

## Project status

This is an early foundation release. The current site contains a navigation structure, introductory information, a nine-province selector, service categories and links to selected official institutions. It is **not** an official government website and does not yet contain a complete or live government directory.

## Files

- `index.html` – website structure and content
- `styles.css` – responsive dark-and-gold design
- `app.js` – province/service interactions and search
- `manifest.webmanifest`, `service-worker.js` – installable app shell and basic offline caching
- `offline.html` – offline fallback
- `404.html` – not-found page
- `.nojekyll` – tells GitHub Pages not to run Jekyll processing

## GitHub Pages

Repository: https://github.com/Bhuti99/African-Intelligence-Government-Explorer

Expected website address:
https://bhuti99.github.io/African-Intelligence-Government-Explorer/

Publishing configuration for branch-based Pages:
1. Open **Settings → Pages**.
2. Under **Build and deployment**, choose **Deploy from a branch**.
3. Choose branch **main** and folder **/(root)**.
4. Save and wait for the Pages deployment to complete.

A 404 at the website address can also mean Pages is not enabled for the repository, the publishing source differs, or the deployment has not completed. Adding website files alone cannot change the repository's Pages settings.

## Accuracy principles

- Use official public sources for government facts and contact details.
- Record the source and the date information was checked.
- Do not invent office-holders, contact details, fees, requirements or service availability.
- Clearly distinguish verified information from information still being researched.
- Direct users to the responsible institution for current requirements.

## Development roadmap

1. Confirm GitHub Pages publishing.
2. Build verified profiles for the nine provincial governments.
3. Add national departments and constitutional institutions.
4. Add municipal directory and public facility data from authoritative datasets.
5. Expand citizen service guides and complaint pathways.
6. Add multilingual support, bookmarks and richer offline access.
