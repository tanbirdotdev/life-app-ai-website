# Life App website – Phase 1: audit, structure and design system

## 1. Audit

**Stack:** one static `index.html` page on an old template (Bootstrap 4.3.1, jQuery 1.12.4, WOW.js, two icon fonts). It is served by Apache at life-app.ai. There is no build step. The `assets/*/index.php` files stop visitors browsing the folders.

**The live site is newer than this repo.** These differences matter:

| Item | Repo (`assets/`, old) | Live site (source of truth) |
|---|---|---|
| Vision | School transformation through donor partnerships | "…applied learning happens through engaging digital games…" |
| Mission | 3 lakh students, 2,000 teachers, 500 schools by end of 2025 | "To make learning fun and experiential…" |
| Users | 68K+ | 140K+ (and "Got 4" Play Store rating) |
| SDGs | 4, 8, 9, 10, 17 | 4, 8, 10 |
| Team roles | Long descriptions | Tech entrepreneur in residence, R&D (Content) Head, AI/ML expert, Technology manager |
| Organisation | – | Supported by the Life Lab programme of Women's Organisation for Socio-Cultural Awareness |

Two live images are missing from the repo: `lifeapphomepage2.png` (a newer app screenshot) and `dp.png` (Nilangshu's newer photo).

**Product features, checked against the `lifeapp_flutter_v2` code.** The app has two roles, student and teacher.

| Status | Features |
|---|---|
| Built (shown on the site) | Missions/challenges, Vision videos, Quiz of the Day, reward coins and shop, daily streaks, leaderboards. For teachers: resources (demo lesson plans, Concept Cartoons, Jigyasa/Pragya DIY), PBL textbook mapping, assign homework (with WhatsApp to parents), review submissions, progress reports and report cards, teacher training |
| Not built | Mentor Connect (code says "Phase 2"), achievements/badges, AI tools, school ratings, donor features |

None of the "not built" features appear on the site. Mentors are left off the site entirely, at the client's request.

**Learning domains.** The live site says STEM, SEL, Digital, Financial and AI. The app's subjects are Science, Maths, Financial Literacy, "AI & DA" and GK. No SEL or digital-literacy content was found in the app.

## 2. Information architecture

Navigation: Home · About Us · Life App · Features · Our Impact · For Schools · For Donors, plus a **Download App** button. The nav highlights the section in view.

| # | Section | Anchor |
|---|---|---|
| A | Hero (live home-screen screenshot, Gappu and Bobo) | `#top` |
| B | What is Life App? (real welcome screen captured from the app) | `#what-is-life-app` |
| C | Features: Students / Teachers tabs | `#features` |
| – | Meet Gappu and Bobo + Gabo Run (real game screens, running sprite) | `#gabo-run` |
| D | Explore Life App: Phase 2 demo slot | `#explore` |
| E | The problem we're solving (charts rebuilt as HTML) + how Life App responds | `#problem` |
| F | Vision and Mission | `#vision-mission` |
| G | Learning domains: Science, Maths, Financial literacy, AI and data | `#domains` |
| H | Impact model: engage → measure → rate → donors give | `#impact` |
| I | SDGs 4, 8, 10 | `#sdg` |
| J | Get involved: Students & parents, Teachers & schools, Donors & CSR, Partners | `#get-involved` (`#for-students`, `#for-schools`, `#for-donors`, `#for-partners`) |
| K | About us: organisation and core team | `#about` |
| L | Final call to action | – |
| M | Footer | `#contact` |

All sections are built. Every call to action is a Google Play link or an email to info@life-app.ai with a preset subject line. The site has no forms and needs no backend.

### Screens from the Flutter project

The project has no saved screenshots, so screens were captured by running its existing web build (`build/web`) locally. Nothing in the Flutter project was changed.

- **Captured:** the welcome screen, and Gabo Run (runner select and gameplay). Gabo Run was opened with its built-in `?dev` flag; the "DEMO" coin badge was cropped out of the character images.
- **Not captured:** every screen after login (home, missions, quiz, leaderboard, teacher tools). They need a phone number and OTP. The hero uses the current home-screen screenshot from the live site.

### Current visual design: editorial (Awwwards-inspired)

The section order follows the brief (A–M, with the Gabo Run section between C and D). The look comes from `css/editorial.css`, loaded last:
- **Type:** Bricolage Grotesque for display, with key words in Instrument Serif italic.
- **Layout:** a full-bleed blue hero with Gappu and Bobo set inside the headline; a ticker of real app features; numbered section labels.
- **Sections:** a dark bento grid for features, list rows for learning domains, impact cards that stack as you scroll, and an oversized footer wordmark.
- **Motion:** respects reduced-motion settings; the ticker stops when motion is reduced.

The earlier design is kept in `_archive/design-v1/`; don't upload that folder when deploying.

#### Update: feedback round on the editorial design
- **Navbar:** floating pill header that stays at the top while scrolling, with an active-section highlight and a reading-progress line.
- **Hero phone:** the student home screen is rebuilt in HTML/CSS from the Flutter v2 code (`student_homescreen_mobile.dart` and its widgets) with sample data, replacing the old screenshot. Styles live in `css/app.css`; it slowly scrolls through the screen (motion only).
- **QR code:** `images/brand/qr-google-play.svg` links to the Google Play listing (`com.life.lab`). It is shown in the hero (wide screens) and the download band (not on phones). Not yet scan-tested.
- **What is Life App:** light 3D stage that tilts with the mouse, with floating feature chips.
- **Features:** 13 app screens (7 for students, 6 for teachers) rebuilt from the Flutter code with sample names and numbers, labelled as illustrative. On wide screens the section pins and the screens move sideways as you scroll; on phones and with reduced motion it is a swipeable row. The Vision video plays a YouTube video whose ID comes from the app's `assets/mock_data/all_visions.json`; the player loads only after pressing play. The Quiz of the Day sample is clickable.
- Assets copied (as WebP/SVG) into `images/app/`; Flutter originals untouched.

#### Update: navbar, features and Gabo Run polish
- The navbar pill fills with strong white as the page scrolls (CSS scroll timeline; Firefox shows the plain pill).
- Features: phone frames have no camera island; switching Students/Teachers keeps the scroll position and slides the new row in.
- Section 03: Gappu (running) and Bobo (skateboard, rendered from the game's skateboard model) take turns over the game's low and high barriers.
- Section 03 phone: a 10 s, silent, looping clip of real Gabo Run gameplay (`images/product/gabo-run-gameplay.mp4`, poster `gabo-run-poster.webp`). It was recorded from a scratch copy of `run-game-v2`, with an autopilot steering Gappu to the right answer ("Which is SMALLER?" → 5). The Flutter project was not changed. A hand (Microsoft Fluent Emoji, MIT licence, `images/illustrations/hand-pointer.webp`) replays each swipe in time with the video. With reduced motion, only the poster shows.

## 3. Design system

These are in `css/tokens.css`.

- **Colour.** Brand blues come from the app's `app_colors.dart`:
  - `#304FFE` for actions. White text on it passes WCAG AA.
  - `#1A237E` for headings and dark sections.
  - `#0091EA` for decoration only. It fails contrast as text on white.
  - Orange `#FF6D00` for small highlights, echoing the logo dots. Amber `#FFAB00` for badges, with dark text.
  - Neutrals are blue-tinted whites.
- **Type.** Nunito 800/900 for headings (rounded and friendly) and DM Sans for body text (17px, line height 1.6).
- **Spacing.** A spacious scale, with sections padded at about 64–120px, fluid.
- **Shape.** Radius 14px on cards, 22px on feature blocks and pills on buttons. Borders are used instead of heavy shadows, and there is a single soft shadow on the phone frame.
- **Components.** Buttons (primary, outline, light, ghost), Google Play button, sticky header with a mobile menu, phone frame, ARIA tabs, feature item, badge, section heading.
- **Visual language.**
  - Illustrations come from the app's own 2D cartoon set: Gappu, Bobo, and the classroom scenes.
  - Line icons are inline SVG.
  - The 3D-style and stock-photo assets in the app's `_unreferenced_review/` folder are not used, because they don't match this style.
- **Motion.** A small fade-up on scroll only. It is turned off for `prefers-reduced-motion`, and content stays visible without JavaScript.

## 4. Files

```
index.html
css/   tokens · base · components · sections · demo (Phase 2 component, self-contained)
js/    main.js (menu, tabs, reveal; no dependencies)
images/brand · illustrations · product · team   (WebP, ~430 KB in total)
```

**Phase 2 hook:** replace the contents of `[data-demo-slot]` in `#explore` with the interactive demo, for example an `<iframe src="demo/">`. Nothing else needs to change.

## 5. Open items to confirm

1. **Stats.** Are 100K+ downloads, 140K+ users, 300+ reviews and a 4★ rating current?
2. **iOS.** Only Google Play is shown. Is there an App Store version?
3. **Gabo Run.** It is in the latest Flutter code. Has it shipped in the Play Store version? If not, label it "coming soon".
4. **Logged-in screens.** Capturing home, missions, quiz, leaderboard and the teacher tools needs a test account. Someone could sign in to one in the browser so the screens can be captured, or send phone screenshots.
5. **Learning domains.** The site shows the four domains found in the app. The live site also claims SEL and digital literacy, which aren't in the app.
6. **Problem statistics.** These come from the old site's images. The "private tuition and extracurricular" chart had no source on it, and the other sources haven't been checked.
7. **SDG icons.** The tiles use official SDG colours and numbers. The official UN icons can be dropped in if you want them; the UN has its own guidelines for using them.
8. **Social links.** No Life App accounts were found, so the footer links to Life Lab's LinkedIn page.
9. **Claims left out.** "AI-powered" and "NEP-aligned" were dropped from the approach text because the app shows no evidence of either. School ratings and donor matching are described as the organisation's model, not as app features.
10. **Team.** Nilangshu's photo is the older one in the repo; the live site uses `dp.png`. Reep has no LinkedIn link.
11. **Old template.** The `assets/` folder is no longer used by the new page. It is kept for now and can be removed once the new site is approved.
