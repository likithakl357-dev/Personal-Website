# Likith Charan — Portfolio V5.5

An original editorial portfolio refined from V5.4, retaining the approved centred photographic hero and redesigning the project archive as a colourful editorial mosaic with a compact index and preserving the advanced scroll reveals. The crossed-arm portrait has a new transparent cutout; the original photograph is preserved and its face is layered into the cutout using a soft CSS mask. The close-up remains the navigation avatar.

## Start on Windows (VS Code)

1. Use Extract All to extract the ZIP into a folder named **Likith-Portfolio-V5.5**. Open that folder (the folder containing `pom.xml`, `START-PREVIEW.bat` and `src`).
2. Double-click `START-PREVIEW.bat`, or run the following in PowerShell:

   ```powershell
   code .
   python -m http.server 8765 --bind 127.0.0.1 --directory src/main/resources/static
   ```

3. Open **http://localhost:8765/** in Chrome or Edge. Keep the terminal open; press Ctrl+C to stop it.
4. If the old portfolio is still running, stop the previous server first. Press Ctrl+F5 to clear the browser's cached page. If Python is not available as `python`, use `py` instead.

No npm install, Node build, API keys, paid plugins, external font CDNs or WebGL are required for the core website. All animation libraries and fonts are bundled locally. The unrelated 3D waveform study and its unused dependency have been removed. An HTTP server is needed to fetch the project catalog. Double-clicking the HTML directly is not supported.

## Spring Boot (optional)

Java 21 and Maven 3.9+:

```powershell
mvn clean test
mvn spring-boot:run
```

Open http://localhost:8080/. Build with `mvn clean package`; run `java -jar target/likith-portfolio-5.5.0.jar`. The existing REST endpoints remain: `/api/health`, `/api/projects`, and `/api/projects/{id}`.

Static hosting: publish `src/main/resources/static` without a frontend build. Render Web Service: existing Dockerfile builds the Spring Boot backend and listens on PORT (default 10000). All local frontend links are relative and work on a site subpath.

## Motion architecture

- A first-session signal-trace entrance built with GSAP. Tamil, Hindi, English and the name reveal use synchronized masks, a moving signal and a colored curtain. The overlay completes in about 3.15 s, with the portrait and typography settling shortly afterward. Escape or Skip entrance dismisses it; deep links, returning sessions and reduced-motion visitors bypass it. Replay is in the footer.
- SplitText staggers the Latin name letters; complete Tamil and Hindi words retain their native script shaping. Locally bundled Noto fonts provide predictable rendering.
- A continuous neutral studio backdrop with centre-cropped portrait, integrated navigation, a full-width static name across the lower foreground, compact contextual side notes and independent photo/name scroll layers. On small screens the portrait fades into the canvas beneath oversized two-line typography.
- ScrollTrigger coordinates the hero layers, actual project screenshot masks, title wipes, parallax and staggered content reveals. No forced horizontal scrolling, pinning or scroll trapping.
- Lenis smooths desktop mouse-wheel scrolling and stays synchronized with ScrollTrigger; touch/mobile and reduced-motion browsing keep native scrolling.
- The Lab uses alternating two- and three-card colour-led gallery rows, original project captures and honest typographic covers for projects without supplied media. Responsive layouts adapt to smaller screens and filtered results use a regular grid. Switch to the compact Index to scan all projects or preview real screenshots on desktop hover. Search, filters, sort, expansion and view preferences work independently of GSAP. Flip animates layout changes and new gallery tiles reveal when entering the viewport.
- GSAP 3.15.1 (core, ScrollTrigger, SplitText, Flip) and Lenis are supplied locally in `vendor/` with package metadata, original license notices and attribution. No CDN or network access is necessary for normal local use.

## Contents

All 17 projects, 12 existing repository references, 10 project images, the original antenna MP4 and supplied résumé have been preserved. Project records without supplied media use typography-based catalogue covers and text-led case studies, not invented screenshots.

| To edit | File |
|---|---|
| Homepage, about, experience, contact | `src/main/resources/static/index.html` |
| Project details, images, references | `src/main/resources/static/data/projects.json` |
| Case study and web résumé | `project.html`, `resume.html` in the static folder |
| Visual design | `css/styles.css`, `css/studio.css`, `css/editorial-hero.css`, `css/lab-v54.css` |
| Content, archive, project pages | `js/app.js` |
| Homepage motion | `js/motion-v5.js` |
| Early theme/motion preferences | `js/preferences.js` |
| Portraits, project screenshots and video | `images`, `videos` |
| PDF and licensed local fonts | `assets` |

The contact form opens an email draft; it does not send mail or collect information on a server. GitHub stats make an optional public API request only when requested. Before publishing, review the original SkillBridge and TrialTrack screenshots for visible email/demo login details and replace them if not intended for public display.

## Tests

```powershell
python tests/static_check.py
node --check src/main/resources/static/js/app.js
# Start preview first, then:
node tests/preview_check.js
```

Optional real Chromium regression: `pip install playwright`, `playwright install chromium`, then `python tests/browser_smoke.py` with local HTTP preview running. Existing test harness covers project render behavior, filter/sort/search, preferences, media links, skip/timing and missing cases. See QA_REPORT.md for completed checks and environment limitations.
