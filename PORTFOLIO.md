# Wong Jia Sen portfolio

GitHub Pages can serve `docs/` directly. The root README is the GitHub profile.

- Run `npm ci` at the repository root to install dependencies.
- Run `npm start` for a watched build at [127.0.0.1:4173](http://127.0.0.1:4173/). Reload after making changes.
- Run `npm run build` and `npm test` before publishing. Include the generated files in `docs/bundle/` with the source changes. Tests check the local references, privacy of the public copy, and movement in the Three.js scenes. The test harness stubs the 2D dial drawing surface.
- Edit the portfolio in `docs/index.html` and the web résumé in `docs/resume.html`. The print and download links use `docs/media/wong-jia-sen-cv.pdf` directly. The PDF includes a phone number. When replacing it, review the personal details, update the HTML and refresh the SHA-256 in `tests/portfolio.test.mjs`.
- Keep confidential client material and other CV copies out of the published directory.

## Adding a project

1. Add a record to the `projects` array in [content/projects.mjs](content/projects.mjs). Copy Grocerly for a gallery. Choose a stable lowercase `id` with hyphens and set `category` to `client-work`, `hackathons`, `university-projects`, `side-projects` or `minigames`. Order within each group follows the file.
2. Fill in `name`, `type`, `summary`, `tools` and `notes`. Each note is a heading and a paragraph. The role, label, public repository name, demo link and images are optional. Omit private links and unapproved screenshots.
3. Put original screenshots in `docs/media/work/<id>/`. For each image supply its path relative to `docs/media/`, pixel width and height, alt text and a short caption. The first image is the cover. The scroll can display up to three portrait screens together. The standalone page uses the full gallery.
4. To feature a project, add its ID to `selected` in the order it should appear. Keep at least one featured project with an image. Only this shortlist enters the 3D scroll and loads its artwork up front.
5. Run `npm run build` and `npm test`. [scripts/render-projects.mjs](scripts/render-projects.mjs) updates the selected and catalog blocks in `docs/index.html` and creates `docs/projects/<id>.html`. It removes obsolete generated pages when a project leaves the catalogue. Include the generated pages, bundles, source and media when publishing. Restart `npm start` after catalogue edits.

## Interaction

The loading dial in `docs/index.html` covers the site until `src/entry.js` finishes decoding the opening and featured images, loading fonts and preparing the five 3D scenes or their fallbacks. If an asset fails or loading takes more than 15 seconds, visitors can retry or continue manually.

The hourglass and skyline are built in `src/orrery.js`, `src/skyline.js`, and `src/clockwork.js`. The custom materials are in `src/materials.js`. The gold chart is drawn by `src/chart.js`. `src/main.js` controls scroll progress, input, audio and the two dialogs.

Drag the hourglass, armillary sphere or city horizontally to rotate it. Click the glass to flip it, the sphere to cycle through skills, or the city to turn it by a quarter turn. The About Me skyline rotates once every 90 seconds while in view. It pauses during a drag and eases back into motion from the angle you chose. Keyboard users can focus these models and use the arrow keys, Home to reset the angle, and Space or Enter to activate them. The clock uses UTC+8. Audio is opt-in. Reduced motion disables automatic rotation and scroll effects. If WebGL fails, the site keeps the stills rendered from the same geometry in `docs/media/sky/`.

The Sound button creates a Web Audio context on demand. `src/sounds.js` builds the original effects from resonances, filtered noise and short grains. `src/audio.js` caches each sound on first use, varies the pitch for the navigation, constellations and five lunar phases, and fades interrupted voices. Turning sound off closes the context. The automatic skyline rotation stays quiet.

To check the effects, turn sound on and flip the glass, move between featured projects on desktop, change a gallery image, select a constellation and a star, try the moons, and drag or click the skyline. Hover or keyboard-focus the envelope for the paper sound, then open and close the message dialog. On touch, tapping the envelope plays the seal sound. Switch sound off during a long cue to check the fade.

The celestial scroll in `src/atlas.js` shares the hourglass’s brasswork and Earth and Moon textures. Its two rollers unfurl each screenshot at the original aspect ratio. The sticky display turns to show a compass rose between projects, and the numbered links jump to each one. Narrow layouts unroll a chart inside each article. Reduced motion keeps each chart open. If WebGL fails, the original screenshots remain available.

`src/interaction.js` controls the compass pointer and gallery. Click a project screen, team photograph, award slide or certificate to open the gallery. Swipe or use the arrow keys to browse, hover for magnification, or follow the full-size link.

The [More projects](http://127.0.0.1:4173/#more-projects) archive uses a constellation for each category. Select a numbered star or a title to open the project. Use the category buttons, Left and Right arrow keys on those buttons, or swipe across the map to switch categories. Each entry has a linkable fragment such as `#screenblur`. Each chart reuses its star positions for subsequent pages. Search all projects combines a category with terms across project names, descriptions and tools. Results show ten links per page. With JavaScript off, all five lists and their project links remain available.

The five moons in Technical skills move with the armillary sphere. Use the arrow keys, Home, End, hover, tap or swipe the example. The All skills control switches to an overview. `src/skills.js` derives both views from the same five articles in `docs/index.html`. Their project links work without JavaScript. `src/chapters.js` updates both the sphere and the brass ring from the same GSAP value.

The envelope in `src/letter.js` opens on hover or keyboard focus, or on scroll for touchscreens. Its fallback is `docs/media/sky/letter.webp`. The contact dialog loads the existing Cloudflare Turnstile and Web3Forms integration on demand. Its configuration is in `docs/js/config.js`.

## About me

Group the current role and degree under Now, with previous work and education under Earlier. Keep work first in each pair so both columns align. The diploma dates cover study through August 2025. The award date is 19 December 2025.

The gallery, full-size view and web résumé share the redacted copy in `docs/media/education/apu-diploma.webp`. Keep the original scan outside the site. If replacing this file, check that the certificate number is permanently masked before updating the checksum in the tests.

## Visual sources

The event images in `docs/media/events/` include the supplied Team HTL photograph, MUBA award slide, MUBA certificate rendered from the PDF and SDC preliminary-round participation certificate for Quora Chat.

The glass, mechanical frame, dial, particles, orbital path and miniature buildings are original geometry and effects. The website uses no footage from the reference clip.

- The sky uses [Webb’s Cosmic Cliffs in the Carina Nebula](https://science.nasa.gov/asset/webb/cosmic-cliffs-in-the-carina-nebula-nircam-image/), NASA, ESA, CSA and STScI.
- The globe uses [NASA Earth Observatory’s 2016 Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) and the [Three.js Earth specular mask](https://threejs.org/examples/textures/planets/earth_specular_2048.jpg).
- The lunar texture comes from [NASA Scientific Visualization Studio’s CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), NASA/GSFC/Arizona State University.
- The skills dial uses five orthographic projections of the same lunar map under different light angles, stored in `docs/media/sky/phases.webp`. The technology marks in `docs/media/skills.svg` are local copies of paths from [Simple Icons 15.22.0](https://github.com/simple-icons/simple-icons/tree/15.22.0/icons). The SVG symbol IDs match the original filenames.
- The site uses self-hosted Cormorant Garamond and Manrope. Their OFL licenses are in `docs/media/fonts/`. The bundled scripts retain their license notices.
- The social sharing image is a composition of the rendered hourglass, the site’s chart, Webb imagery, and its typefaces.
- The archive renders the ink in five public-domain plates from Johann Bayer's *Uranometria* as gold on the night sky. The original scans are [Pegasus](https://commons.wikimedia.org/wiki/File:Uranometria_Pegasus.png) (rotated 180°), [Leo](https://commons.wikimedia.org/wiki/File:Uranometria_Leo.png), [Cygnus](https://commons.wikimedia.org/wiki/File:Uranometria_Cygnus.png), [Delphinus](https://commons.wikimedia.org/wiki/File:Uranometria_Delphinus.png) and [Ursa Major](https://commons.wikimedia.org/wiki/File:Uranometria_Ursa_Major.png). The site serves local WebP copies. Star controls and tracings are interactive overlays.

## Archive sources

- The side projects link to [Beacon](https://github.com/jasonwong1025/beacon/tree/d08b7445b835ea93b388240cb99295dc00e42cfb) and [ScreenBlur](https://github.com/jasonwong1025/screen-blur/tree/c4c533f1d5609f66944fe8ea44504550876279c0). `beacon.jpg` is the original [website rules screenshot](https://github.com/jasonwong1025/beacon/blob/d08b7445b835ea93b388240cb99295dc00e42cfb/docs/screenshots/website-rules.png) with its JPEG extension restored. The second screen comes from [Beacon’s session setup](https://github.com/jasonwong1025/beacon/blob/d08b7445b835ea93b388240cb99295dc00e42cfb/docs/screenshots/popup-session-setup.png).
- [Grocerly](https://github.com/jasonwong1025/mae_assignment/tree/3ec7a2335faa2fc46c64c6bb5392e2d05f021554) has [three recorded Android test runs](https://github.com/jasonwong1025/mae_assignment/tree/3ec7a2335faa2fc46c64c6bb5392e2d05f021554/docs/e2e). The four 576 × 1080 images under `docs/media/work/grocerly/` show the staff journey at 26.700 seconds (welcome), customer journey at 44.500 seconds (checkout), and shortage journey at 32.650 and 41.600 seconds (replacement and packing). The crops omit emulator chrome and the test banner. The [APU Automotive Service Centre](https://github.com/jasonwong1025/oodj-apuasc/tree/4a32b2620f550623a0096cc56705c00964983c50/src/ui) entry describes the Java coursework application.

## Project screenshots

- The five iPhone screenshots in `work/document-scanner/` come from the [CodeSpace AI OCR Scanner App Store listing](https://apps.apple.com/us/app/codespace-ai-ocr-scanner/id6760249536). The gallery uses listing images 2, 3, 5, 6 and 1, converted to WebP at 1080 × 2337 without cropping.

- [LUMO · The Christmas Railway](https://github.com/jasonwong1025/LUMO/tree/486173300991454cdd870f8c39a2d9d6e0915356) supplies the original `Preview.jpg` as `work/lumo/title.jpg`. The four WebP stills were rendered without the HUD from the matching local LUMO Three.js scene and its train and village GLBs. They show the bridge at 380 m, cab at 346 m, echo bell at 436 m and Pinewood 3.65 seconds into the finale. The public build matches the local HTML. For a Minigames entry with a demo URL and images, the first image also opens the game from the archive.

- `gammashield.webp` (1536 × 960) is a lossless WebP capture of the public [GammaShield dashboard](https://gamma-shield.vercel.app/) with no wallet connected on 16 December 2026. Displayed market figures are a static snapshot. [The GitHub README](https://github.com/jasonwong1025/GammaShield/blob/6c154117792fa3d44987e8480e904cd82ff681a7/README.md) credits Wong Jia Sen as Tech Leader on a four-person team.
- `quora-chat.webp` (1728 × 972) is the product view at 04:31 from [Team HTL’s SDC Hackathon 2026 recording](https://github.com/jasonwong1025/quora-chat/blob/03dc347287fa4844b58fc958f59326e66bf0e69c/submission/SDC2026_HTL_DemoVideo.mp4). Only the recording’s side margins and subtitle strip were excluded. The [project README](https://github.com/jasonwong1025/quora-chat/blob/03dc347287fa4844b58fc958f59326e66bf0e69c/README.md) credits Wong Jia Sen as technical lead on a five-person team. The demo uses a simulated WhatsApp interface and demonstration businesses. The public page links to the [recorded walkthrough](https://youtu.be/V8LL5Kc8StU) because the Replit deployment returned 404.
- The [NextGen Fitness capstone](https://github.com/jasonwong1025/capstone/blob/8f2025900e5eb37d2a875c026274b941f82c8140/README.md) screens were rendered offline from Flutter widgets using bundled exercise and recipe records. Meal matches use the backend’s ingredient overlap calculation. AI Coach shows its built-in greeting. APU Auto Centre uses the Swing manager panels with bundled coursework data. ScreenBlur uses its Swift compositor on the public GammaShield dashboard to demonstrate viewer-only masking. Print & signage has no public client screenshots. Set `youtube` to a video ID for an inline project demo.
