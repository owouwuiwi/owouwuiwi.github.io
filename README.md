# Nyanime website

English static presentation, Android download links, client-side QR phone handoff, interactive Engineering Lab and shared-content landing pages.

Published at https://owouwuiwi.github.io/ using GitHub Pages.
Self-hosted fonts retain their included SIL Open Font License notices.
The Android association in `.well-known/assetlinks.json` preserves the existing application identity and signing certificate.

## Architecture & Visual Identity

- **Adaptive Liquid Glass (`assets/nyanime.css`, `assets/showcase.css`):** Supports Nyanime's three ModernUI appearance modes—**Dark Crimson**, **AMOLED Pure Black** (`#000000`), and **Solar Light**—persisting cleanly across the homepage, `/open/`, `/watch/`, `/responsible-use/`, and `/example/`.
- **Interactive Hero Nyanime OS Stage (`assets/lab.js`):** Live cel-shaded twilight canvas with an explicit WCAG 2.2.2 motion pause toggle, Anime4K Smart toggle, AniSkip preview, Anime ↔ Manga continuity morph (via the View Transitions API), Live TV EPG preview, Nostr room reactions, and a refractive Liquid-Lens bottom dock.
- **Four-Mode Experience Studio (`assets/experience.js`):** Accessible keyboard `tablist` covering **Watch**, **Read**, **Live TV**, and **Watch Rooms**, with full sequential fallback when JavaScript is disabled.
- **Engineering Lab (`#lab`):** Live interactive demonstrations of Anime4K Smart & Ultra 4K split-screen optical comparison, 7.1 MIT KEMAR HRTF spatial audio radar, Nostr logical room clock drift recovery, and dual-mode signed APK loading (Private Import, Android Install, and Signed Bridges).
- **Local QR Phone Handoff (`assets/qr.js`):** Zero-dependency ISO/IEC 18004 SVG QR encoder generating scannable Android download QR codes locally in the browser with zero external requests, paired with a top-layer `<dialog>` animated via `@starting-style` and discrete `overlay` transitions.
- **Trusted ARM64 Installer Selection (`assets/releases.js`, `assets/site.js`):** Resolves only verified full ARM64 APKs from `owouwuiwi/nyanime` releases (never delta `.vcdiff`/`.nyadelta` patch releases or untrusted origins), looking back up to 100 releases when latest tags are in-app delta patches.
