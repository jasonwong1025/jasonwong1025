# Wong Jia Sen portfolio

GitHub Pages can serve `docs/` directly. The root README is the GitHub profile.

- Run `npm ci` at the repository root to install dependencies.
- Run `npm start` for a watched build at [127.0.0.1:4173](http://127.0.0.1:4173/). Reload after making changes.
- Run `npm run build` and `npm test` before publishing. Include the generated files in `docs/bundle/` with the source changes. Tests check the local references, privacy of the public copy, and movement in the Three.js scenes. The test harness stubs the 2D dial drawing surface.
- Edit the portfolio in `docs/index.html` and the web résumé in `docs/resume.html`. The print and download links use `docs/media/wong-jia-sen-cv.pdf` directly. The PDF includes a phone number. When replacing it, review the personal details, update the HTML and refresh the SHA-256 in `tests/portfolio.test.mjs`.
- Keep confidential client material and other CV copies out of the published directory.

## Interaction

The loading dial in `docs/index.html` covers the site until `src/entry.js` finishes decoding images, loading fonts and preparing the five 3D scenes or their fallbacks. If an asset fails or loading takes more than 15 seconds, visitors can retry or continue manually.

The hourglass and skyline are built in `src/orrery.js`, `src/skyline.js`, and `src/clockwork.js`. The custom materials are in `src/materials.js`. The gold chart is drawn by `src/chart.js`. `src/main.js` controls scroll progress, input, audio and the two dialogs.

Drag the hourglass, armillary sphere or city horizontally to rotate it. Click the glass to flip it, the sphere to cycle through skills, or the city to turn it by a quarter turn. Keyboard users can focus these models and use the arrow keys, Home to reset the angle, and Space or Enter to activate them. The clock uses UTC+8. Audio is opt-in. Reduced motion disables automatic rotation and scroll effects. If WebGL fails, the site keeps the stills rendered from the same geometry in `docs/media/sky/`.

The celestial scroll in `src/atlas.js` shares the hourglass’s brasswork and Earth and Moon textures. Its two rollers unfurl each screenshot at the original aspect ratio. The sticky display turns to show a compass rose between projects, and the numbered links jump to each one. Narrow layouts unroll a chart inside each article. Reduced motion keeps both charts open. If WebGL fails, the original screenshots remain available.

`src/interaction.js` controls the compass pointer and gallery. Click a project screen, team photograph, award slide or certificate to open the gallery. Swipe or use the arrow keys to browse, hover for magnification, or follow the full-size link.

The [More projects](http://127.0.0.1:4173/#more-projects) archive uses a constellation for each category. Select a numbered star or a title to open the project. Use the category buttons, Left and Right arrow keys on those buttons, or swipe across the map to switch categories. Each entry has a linkable fragment such as `#screenblur`. With JavaScript off, all three lists remain available.

Project content lives in the archive sections in `docs/index.html`. `src/archive.js` derives the tabs, counts and controls from those sections. For each new entry, add the index of its star to the corresponding `projects` array in `src/constellations.js`. The order must match the entries in the HTML.

The five moons in Technical skills move with the armillary sphere. Use the arrow keys, Home, End, hover, tap or swipe the example. The All skills control switches to an overview. `src/skills.js` derives both views from the same five articles in `docs/index.html`. Their project links work without JavaScript. `src/chapters.js` updates both the sphere and the brass ring from the same GSAP value.

The envelope in `src/letter.js` opens on hover or keyboard focus, or on scroll for touchscreens. Its fallback is `docs/media/sky/letter.webp`. The contact dialog loads the existing Cloudflare Turnstile and Web3Forms integration on demand. Its configuration is in `docs/js/config.js`.

## Visual sources

The event images in `docs/media/events/` include the supplied Team HTL photograph, MUBA award slide, MUBA certificate rendered from the PDF and SDC preliminary-round participation certificate for Quora Chat.

The glass, mechanical frame, dial, particles, orbital path and miniature buildings are original geometry and effects. The website uses no footage from the reference clip.

- The sky uses [Webb’s Cosmic Cliffs in the Carina Nebula](https://science.nasa.gov/asset/webb/cosmic-cliffs-in-the-carina-nebula-nircam-image/), NASA, ESA, CSA and STScI.
- The globe uses [NASA Earth Observatory’s 2016 Black Marble](https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/) and the [Three.js Earth specular mask](https://threejs.org/examples/textures/planets/earth_specular_2048.jpg).
- The lunar texture comes from [NASA Scientific Visualization Studio’s CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/), NASA/GSFC/Arizona State University.
- The skills dial uses five orthographic projections of the same lunar map under different light angles, stored in `docs/media/sky/phases.webp`. The technology marks in `docs/media/skills.svg` are local copies of paths from [Simple Icons 15.22.0](https://github.com/simple-icons/simple-icons/tree/15.22.0/icons). The SVG symbol IDs match the original filenames.
- The site uses self-hosted Cormorant Garamond and Manrope. Their OFL licenses are in `docs/media/fonts/`. The bundled scripts retain their license notices.
- The social sharing image is a composition of the rendered hourglass, the site’s chart, Webb imagery, and its typefaces.
- The archive renders the ink in three public-domain plates from Johann Bayer's *Uranometria* as gold on the night sky. The original scans are [Cygnus](https://commons.wikimedia.org/wiki/File:Uranometria_Cygnus.png), [Delphinus](https://commons.wikimedia.org/wiki/File:Uranometria_Delphinus.png) and [Ursa Major](https://commons.wikimedia.org/wiki/File:Uranometria_Ursa_Major.png). The site serves local WebP copies. Star controls and tracings are interactive overlays.

## Archive sources

- The side projects link to [Beacon](https://github.com/jasonwong1025/beacon/tree/d08b7445b835ea93b388240cb99295dc00e42cfb) and [ScreenBlur](https://github.com/jasonwong1025/screen-blur/tree/c4c533f1d5609f66944fe8ea44504550876279c0). `beacon.jpg` is the original [website rules screenshot](https://github.com/jasonwong1025/beacon/blob/d08b7445b835ea93b388240cb99295dc00e42cfb/docs/screenshots/website-rules.png) with its JPEG extension restored.
- [Grocerly](https://github.com/jasonwong1025/mae_assignment/tree/3ec7a2335faa2fc46c64c6bb5392e2d05f021554) includes a recorded customer journey in `docs/e2e/`. The [APU Automotive Service Centre](https://github.com/jasonwong1025/oodj-apuasc/tree/4a32b2620f550623a0096cc56705c00964983c50/src/ui) entry describes the Java coursework application.

## Project screenshots

- `gammashield.webp` (1536 × 960) is a lossless WebP capture of the public [GammaShield dashboard](https://gamma-shield.vercel.app/) with no wallet connected on 16 December 2026. Displayed market figures are a static snapshot. [The GitHub README](https://github.com/jasonwong1025/GammaShield/blob/6c154117792fa3d44987e8480e904cd82ff681a7/README.md) credits Wong Jia Sen as Tech Leader on a four-person team.
- `quora-chat.webp` (1728 × 972) is the product view at 04:31 from [Team HTL’s SDC Hackathon 2026 recording](https://github.com/jasonwong1025/quora-chat/blob/03dc347287fa4844b58fc958f59326e66bf0e69c/submission/SDC2026_HTL_DemoVideo.mp4). Only the recording’s side margins and subtitle strip were excluded. The [project README](https://github.com/jasonwong1025/quora-chat/blob/03dc347287fa4844b58fc958f59326e66bf0e69c/README.md) credits Wong Jia Sen as technical lead on a five-person team. The demo uses a simulated WhatsApp interface and demonstration businesses. The public page links to the [recorded walkthrough](https://youtu.be/V8LL5Kc8StU) because the Replit deployment returned 404.
- The [NextGen Fitness capstone](https://github.com/jasonwong1025/capstone/blob/8f2025900e5eb37d2a875c026274b941f82c8140/README.md) is a text entry. The production software is a private client project.
