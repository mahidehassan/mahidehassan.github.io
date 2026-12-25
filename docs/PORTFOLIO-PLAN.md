# Portfolio plan: the cappuccino journey

The full list of work for mahidehassan.github.io. Each task is small and has its own check.

**How to read it**
- `[ ]` not done yet. `[x]` done, with the date and the proof on the line below.
- A task is ticked only after its check has been run and has passed.
- **Needs Mahide** marks a task that waits for a decision or a file from you.

## Progress

<!-- progress:start -->
**88 of 96 tasks done.**

| Stage | Tasks | Status |
|---|---|---|
| 1. Words and plan | 4 of 4 | Done |
| 2. Clear the ground | 3 of 3 | Done |
| 3. The 3D mug | 11 of 11 | Done |
| 4. The cappuccino | 10 of 10 | Done |
| 5. The fall | 4 of 4 | Done |
| 6. Connect the scroll | 9 of 9 | Done |
| 7. Check the 3D | 6 of 6 | Done |
| 8. The real site: base | 7 of 7 | Done |
| 9. The real site: home page | 13 of 14 | In progress |
| 10. The real site: project stories | 7 of 8 | In progress |
| 11. Sharing and search | 6 of 6 | Done |
| 12. Final checks | 8 of 9 | In progress |
| 13. Publish | 0 of 5 | Not started |
<!-- progress:end -->

## What we are building

A dark, scroll-driven portfolio. A mug falls from the sky and becomes a cappuccino while you read about Mahide.

| Part of the page | What the mug does | What you read |
|---|---|---|
| Hello | Only beans are on screen, the mug is above it | Name and role |
| About | A thin pour of coffee from the top right | Short introduction |
| Work | A thick pour of milk from the top left | Three projects and two smaller ones |
| Experience | Foam rises to the rim | Jobs and degree |
| Skills | Four shakes of cocoa draw an M | Four skills |
| Contact | The hot mug alone, on the right | Email and links |

## Rules for every task

- Dark mode only. One accent colour.
- The scroll drives everything, through GSAP ScrollTrigger. It plays backwards when you scroll up.
- The text is about Mahide. It never explains how to make the drink. The drink is called a cappuccino, not coffee.
- No sugar, spoon, saucer, jug or brand name on the mug.
- Only true facts. No invented numbers, quotes or results.
- No long dashes in the text.
- Everything can be read and used without the 3D, by keyboard, and with animations turned off.
- 3D budget: under 100 draw calls and under 100,000 triangles. Nothing is drawn when nothing changes.
- Nothing is committed or pushed until Mahide says yes to that commit.

## Where things live

| Path | Job |
|---|---|
| `src/mug/state.ts` | Every value the scroll can change, and where each one starts |
| `src/mug/shape.ts` | Sizes of the mug and the maths: inside wall, level drink, pour curve, falling cocoa |
| `src/mug/shape.test.ts` | Tests for that maths |
| `src/mug/models.ts` | The 3D shapes: mug, handle, bean, pour |
| `src/mug/surface.ts` | How the drink looks: coffee, milk, foam and cocoa |
| `src/mug/scene.ts` | Lights, camera, shadow, steam, and drawing one picture from the state |
| `src/mug/journey.ts` | The approved scroll journey, connected to the scene |
| `src/mug/pace.ts` | Lowers the sharpness of the 3D on slow computers |
| `src/content/` | All text and project facts |
| `src/app/` | The home page, the project stories, and their styles |
| `src/styles/` | What every style file shares |
| `src/components/` | Menu, pictures, the mug on the page, the copy button and the checkout demo |

The first check of the 3D happens in the wireframe page (`C:\HDD\CatVarse\wireframe-coffee`), because its scroll is already approved. The same files in `src/mug/` then move into the real site.

---

## 1. Words and plan

- [x] **1.1 Change "coffee" to "cappuccino" in the hello.** New line: "Hey, I'm Mahide, and I love cappuccino." Check: the heading on the page.
  - Done 23 Dec 2026: the page heading reads "Hey, I'm Mahide, and I love cappuccino."
- [x] **1.2 Change it in the last heading too.** New line: "Let's talk over a cappuccino." Check: the word "coffee" is nowhere in the visible text.
  - Done 23 Dec 2026: the last heading reads "Let's talk over a cappuccino." and the word coffee is no longer in the visible text
- [x] **1.3 Write this plan.** Check: this file is in `docs/`.
  - Done 23 Dec 2026: this file
- [x] **1.4 Bring back the story line in the opening.** Mahide's choice: "So let's make a perfect cappuccino, shall we? On the way, I'll show you my work as a UI/UX engineer." Check: it fits without scrolling on laptop and phone.
  - Done 23 Dec 2026: restored word for word. It fits with both buttons at 1440, 1024 and 390 wide, and the accessibility scan is clean

## 2. Clear the ground

- [x] **2.1 Confirm the old site is safely copied.** Compare the repo with `C:\HDD\CatVarse\portfolio-old`. Check: every old source file is identical there.
  - Done 23 Dec 2026: public, .github and every file in src are identical in portfolio-old (only the parked draft was extra, and it is copied to mug-3d-notes/first-draft)
- [x] **2.2 Remove the old page code from the repo.** Old `src/components`, `src/lib`, `src/app/page.tsx`, `src/app/work` and the parked `src/coffee`. Keep `src/content`, `public` and the settings files. Check: `src` holds only what the new site uses.
  - Done 23 Dec 2026: src holds only app, content and mug
- [x] **2.3 Put a small temporary page in place.** Check: `npm run build` and `npm run typecheck` pass.
  - Done 23 Dec 2026: build and typecheck pass

## 3. The 3D mug

- [x] **3.1 List every value the scroll controls.** `state.ts`, the same names as the wireframe. Check: a test compares it with the wireframe's list.
  - Done 23 Dec 2026: test passes: 22 values, the same as the wireframe
- [x] **3.2 Set the mug's sizes.** `shape.ts`: height, base, wall thickness, inside wall. Check: a test shows the inside always sits within the outside.
  - Done 23 Dec 2026: test passes: the wall is at least 0.05 thick at every height
- [x] **3.3 Work out the level drink.** The surface stays flat while the mug tilts and stops at the wall. Check: a test at 0, 12 and 30 degrees.
  - Done 23 Dec 2026: tests pass at 0, 12 and 30 degrees
- [x] **3.4 Model the body.** One turned shape with a rounded lip, a hollow inside and a rounded base. Check: no holes or dark seams in the pictures.
  - Done 23 Dec 2026: close-ups checked. A bright line under the base was found and fixed
- [x] **3.5 Model the handle.** A flattened loop that joins the wall cleanly. Check: no gap at either join, seen from the front, side and above.
  - Done 23 Dec 2026: seen from the front, side and above. The first version was inside out, now fixed
- [x] **3.6 Give it a ceramic finish.** Matte off-white with a soft shine. Check: highlights look soft next to the reference photos.
  - Done 23 Dec 2026: compared with the photos. It is more matte than the glossy Costa cup, on purpose
- [x] **3.7 Build the light.** A large soft window light, a warm edge light, and reflections made in code. Check: the mug stands out from the dark page on both sides.
  - Done 23 Dec 2026: soft light on the left, warm edge on the right, both visible on the dark page
- [x] **3.8 Set the camera.** The same framing as the wireframe, so the approved positions stay true. Check: the mug's place matches the line drawing within 3% of the screen width.
  - Done 23 Dec 2026: the mug's middle is within 1.2% of the line drawing at three points of the scroll
- [x] **3.9 Add the ground shadow.** It gathers as the mug comes down. Check: visible on the dark page, with no hard edge.
  - Done 23 Dec 2026: soft shadow in a faint pool of light
- [x] **3.10 Match the mug in Mahide's picture.** Added 23 December 2026. Height, narrowing sides, small base and chunky high handle, measured from the picture. Check: a test compares the proportions, and the two outlines are compared side by side.
  - Done 23 Dec 2026: all 11 tests pass. From the same angle, the left outline is within 2 pixels of the 128 pixel picture and the handle within 4. The coffee level was raised to keep one part coffee to two and a half parts milk and foam
- [x] **3.11 Make the mug dark and glossy.** Added 23 December 2026, asked for by Mahide. It replaces the matte off-white of 3.6. Near-black glaze, with a streak of light on the left and a warm edge on the right that move as the mug turns. Check: the mug stands out from the dark page and shows its shine at every stop.
  - Done 23 Dec 2026: all 36 stops viewed on laptop and phone. The streak and the warm edge show at every standing stop. All 11 tests, the type check, the build and the accessibility scan pass. Still at most 9 draw calls and 194 KB compressed

## 4. The cappuccino

- [x] **4.1 Draw the coffee.** Dark brown with a golden rim. Check: visible at the bottom of the mug during the first pour.
  - Done 23 Dec 2026: visible in the bottom of the mug on laptop and phone
- [x] **4.2 Work out the pour curve.** It starts off screen, bends, and gets thinner as it falls. Check: a test shows the width shrinks and the start is above the screen.
  - Done 23 Dec 2026: test passes: it always falls and always gets thinner. It starts above the screen
- [x] **4.3 Pour the coffee from the top right.** Thin and dark, with a soft landing. Check: it lands on the drink and never crosses the mug wall.
  - Done 23 Dec 2026: lands in the coffee, clear of the rim
- [x] **4.4 Pour the milk from the top left.** Thicker and white. Check: same as 4.3.
  - Done 23 Dec 2026: lands in the coffee, clear of the rim
- [x] **4.5 Let the milk open in the coffee.** A white pool with brown around it, as in the photo. Check: compare with `milk-into-espresso.png`.
  - Done 23 Dec 2026: white pool with brown around it. Smaller than in the photo, as in the approved wireframe
- [x] **4.6 Raise the foam to the rim.** Thick, matte, with small bubbles and a brown edge. Check: it reaches the rim and never pokes through the wall.
  - Done 23 Dec 2026: reaches just under the rim, inside the wall
- [x] **4.7 Shake the cocoa in four parts.** Each shake draws one line of the M. Check: the M is readable after the fourth shake.
  - Done 23 Dec 2026: the M is readable after the fourth shake and at the finish
- [x] **4.8 Make the cocoa fall.** Fine powder from the top of the screen. Check: it lands where its line appears.
  - Done 23 Dec 2026: the powder lands at the tip of the line being drawn
- [x] **4.9 Add steam.** Soft and slow, moved by the scroll. Check: visible at the end, gone everywhere else.
  - Done 23 Dec 2026: only at the finish. It moves with the scroll and rests when you stop
- [x] **4.10 Add more foam.** Pile it above the rim so it bulges softly over the lip. It covers the top first, then rises. Check: clearly higher than the rim on laptop and phone, the M is still readable, and it never pokes through the wall.
  - Done 23 Dec 2026: 12 of 12 tests pass, including a new one for the heap: above the rim, inside the wall, gentle under the letter. All 36 stops viewed at 1440 and 390 wide. Motion-off, no-WebGL and accessibility checks clean. Download still 194 KB
  - Changed 23 Dec 2026: Mahide found it too high and picked option C from side by side pictures, about half that height (`HEAP` is now 0.22, was 0.42). It is a gentle mound just above the rim. All 12 tests, the build and the page checks pass, and 36 scroll stops were viewed on laptop and phone

## 5. The fall

- [x] **5.1 Model one bean.** With its curved crease. Check: it reads as a coffee bean when small.
  - Done 23 Dec 2026: the crease is visible, also on phones
- [x] **5.2 Hang eight beans around the hello.** Check: none covers the text at laptop and phone size.
  - Done 23 Dec 2026: clear of the text at 1440, 1024 and 390 wide
  - Changed 26 Dec 2026: Mahide asked to take these eight beans away. The last letter of "cappuccino" in the headline is a coffee bean instead.
- [x] **5.3 Drop the beans first.** Check: they leave before the mug arrives.
  - Done 23 Dec 2026: they are falling before the mug appears
- [x] **5.4 Drop the mug.** It tumbles, lands, hops once and settles. Check: it is fully off screen before any scroll.
  - Done 23 Dec 2026: off screen at the top of the page on laptop and phone

## 6. Connect the scroll

- [x] **6.1 Move the approved journey into `journey.ts`.** Same steps, same positions. Check: the timings are unchanged from the wireframe.
  - Done 23 Dec 2026: moved with the same steps, timings and positions
- [x] **6.2 Join the journey to the 3D scene.** Draw only when something changes. Check: no new pictures are drawn while the page is still.
  - Done 23 Dec 2026: 0 drawing calls in 1.5 seconds of rest
- [x] **6.3 Put the 3D mug in the wireframe page.** Check: the whole page scrolls from start to finish with no errors.
  - Done 23 Dec 2026: 36 stops on laptop and on phone, no errors
- [x] **6.4 Keep the line drawing page for comparison.** Check: it opens at its own address.
  - Done 23 Dec 2026: at /line-drawing
- [x] **6.5 Handle phones.** The mug lives in the top band. Check: 390 by 800.
  - Done 23 Dec 2026: checked at 390 by 800. Nothing is drawn over the text
- [x] **6.6 Handle a resized window.** Check: narrow to wide and back matches a fresh load.
  - Done 23 Dec 2026: narrow to wide is pixel for pixel the same as a fresh load
- [x] **6.7 Handle animations turned off.** The finished mug sits beside the email. Check: with reduced motion on.
  - Done 23 Dec 2026: the finished mug sits beside the email
  - Changed 24 Dec 2026: Mahide chose to show motion to everyone, so the reduced motion setting on a device is no longer followed. The still page is now only for browsers without scripts or 3D.
  - Changed 26 Dec 2026: the reduced motion setting is followed again. Those visitors get a calm page with the finished mug beside the email, and a friendly invitation to switch motion on. Their choice is remembered.
- [x] **6.8 Handle a browser without 3D.** The page keeps all its text and links. Check: with WebGL blocked.
  - Done 23 Dec 2026: with 3D blocked, all text and links stay and there are no page errors
- [x] **6.9 Handle a lost 3D picture.** Browsers sometimes drop the graphics memory. Check: force it, then see the mug come back.
  - Done 23 Dec 2026: after a forced loss the picture comes back exactly the same

## 7. Check the 3D

- [x] **7.1 Compare it with your four photos.** Check: pictures of every step, looked at one by one.
  - Done 23 Dec 2026: every step looked at, on laptop and phone
- [x] **7.2 Count the cost.** Check: draw calls and triangles are inside the budget above.
  - Done 23 Dec 2026: at most 9 draw calls and 79,280 triangles
- [x] **7.3 Measure the time for one picture.** Check: written down for laptop and phone size.
  - Done 23 Dec 2026: Intel UHD 630 laptop graphics: 9 to 21 ms at 1440 wide (one early reading of 35), 10 to 13 ms at phone size on the same laptop. Normal scrolling stays close to 60 pictures a second, with one short pause of about 0.1 seconds at the start
- [x] **7.4 Measure the download size.** Check: written down, compressed.
  - Done 23 Dec 2026: 194 KB compressed, including Three.js and GSAP
- [x] **7.5 Run the accessibility scan again.** Check: no problems on laptop and phone.
  - Done 23 Dec 2026: no problems on the home page (laptop and phone) and the three story pages (laptop)
- [x] **7.6 Needs Mahide: approve the look of the mug.** Colour, light, spin speed and pours. Nothing in stage 8 starts before this.
  - Done 23 Dec 2026: approved by Mahide after picking foam option C: "Yes, build the site"

## 8. The real site: base

- [x] **8.1 Set the colours.** Near-black page, off-white text, one accent. Check: all text passes AA contrast.
  - Done 23 Dec 2026: near-black page, foam white text, one warm accent. The contrast scan finds no problems on any page
- [x] **8.2 Set the font.** One sans font, stored in the site. Check: no request to an outside font service.
  - Done 24 Dec 2026: Marcellus for the headings and Figtree for the text, picked by Mahide from pictures of the real page. Both are stored in the site, 34 KB together. No page asks any other server for anything
- [x] **8.3 Set the sizes.** Headings, text and spacing for phone, tablet and laptop. Check: 390, 768, 1024 and 1440 wide.
  - Done 23 Dec 2026: no page runs off the side at 320, 360, 390, 768, 1024, 1440 and 1920 wide
- [x] **8.4 Build the page frame.** Language, title, description and a skip link. Check: the skip link works by keyboard.
  - Done 23 Dec 2026: the first Tab shows the skip link, and it is visible
- [x] **8.5 Build the menu.** One line, and it marks the current section. Check: laptop and phone.
  - Done 23 Dec 2026: one line on laptop and phone. It marks the section being read
- [x] **8.6 Build the buttons and links.** With hover, press and focus states. Check: by mouse and keyboard.
  - Done 23 Dec 2026: all can be reached and used by mouse, touch and keyboard, with a visible focus ring
- [x] **8.7 Write the styles in SCSS.** The four style files, with shared sizes and mixins in `src/styles/_shared.scss`. Check: every page looks exactly as before.
  - Done 23 Dec 2026: Sass 1.109. The old and new builds were compared in Chrome at up to 4 sizes: 2,808 elements, none different

## 9. The real site: home page

- [x] **9.1 Hello.** Check: heading, role and both buttons show without scrolling.
  - Done 23 Dec 2026: heading on two lines and both buttons visible at 7 sizes, from 1440 by 900 to 320 by 568
- [x] **9.2 Load the mug after the text.** Check: the text can be read before the 3D arrives.
  - Done 23 Dec 2026: on a slow phone setting the text shows after 1.3 seconds and the mug after 10.2
- [x] **9.3 Show a quiet loading state.** Check: on a slow connection.
  - Done 23 Dec 2026: a small label, "Warming up the mug", shows after about 2 seconds of waiting and leaves when the mug is ready
- [x] **9.4 About.** Three short lines. Check: readable while the mug moves.
  - Done 23 Dec 2026: three short lines. The mug's swing to each side was made a little smaller, so it no longer touches text at 1440 wide
- [ ] **9.5 Needs Mahide: a clear photo.** Plain background. The section works without it until then.
- [x] **9.6 Orbitax project.** Real picture, one sentence, link. Check: link opens its story.
  - Done 23 Dec 2026: real picture of orbitax.com. The card opens its story, and Back returns to the same place
- [x] **9.7 Twelve Clothing project.** Same check.
  - Done 23 Dec 2026: the picture is my 2026 redesign concept and says so. The link works
- [x] **9.8 Nidle project.** Same check.
  - Done 23 Dec 2026: the picture is the 2026 redesign concept and says so. The link works
- [x] **9.9 Swisscontact and Payra Port.** Smaller. Check: no claim that is not confirmed.
  - Done 23 Dec 2026: only the name and the kind of design work are stated
- [x] **9.10 Experience and degree.** Check: titles and dates match the CV.
  - Done 23 Dec 2026: titles and dates compared with the CV text
- [x] **9.11 Skills.** Four skills around the mug, one for each shake. Check: laptop and phone.
  - Done 23 Dec 2026: four skills, one for each shake, on laptop and phone
- [x] **9.12 Contact.** Email, copy button and links. Check: every link opens the right place.
  - Done 23 Dec 2026: the copy button copies the address and says so. The email and profile addresses are right
- [x] **9.13 Phone layout of the whole page.** Check: nothing runs off the side at 360 and 390 wide.
  - Done 23 Dec 2026: nothing runs off the side at 360 and 390 wide
- [x] **9.14 Lower the 3D sharpness on slow computers.** Added after 7.3: basic laptop graphics are close to their limit. Check: it drops by itself when pictures take too long, and the text stays sharp.
  - Done 23 Dec 2026: src/mug/pace.ts, with 4 tests. On a computer made slow on purpose it went from full to 75% and then 55%. It goes back to full when less does not help

## 10. The real site: project stories

- [x] **10.1 Build one story layout.** The problem, what I did, what changed. Check: works for all three.
  - Done 23 Dec 2026: one layout for all three stories
- [x] **10.2 Orbitax story.** Check: only confirmed results.
  - Done 23 Dec 2026: every number is also in the CV
- [x] **10.3 Twelve Clothing story.** Check: redesigned screens are labelled as a 2026 concept.
  - Done 23 Dec 2026: the checkout is introduced as a 2026 redesign concept with sample data
- [x] **10.4 Bring back the checkout demo.** Inside this story only, marked "Try it". Check: mouse, touch and keyboard.
  - Done 23 Dec 2026: used by touch and keyboard at phone size, mouse at laptop size: quantity, discount, missing salesperson, sale, new sale
- [x] **10.5 Bring back the cart tests.** Check: `npm test` passes.
  - Done 23 Dec 2026: 3 cart tests pass
- [x] **10.6 Nidle story.** Check: no results are claimed.
  - Done 23 Dec 2026: no results section on this story
- [x] **10.7 Link each story to the next one.** Check: every link, forwards and home.
  - Done 23 Dec 2026: each story links to the next one, and the menu and name lead home
- [ ] **10.8 Needs Mahide: your own words.** One rough paragraph for each project, then I tidy it.

## 11. Sharing and search

- [x] **11.1 Page titles and descriptions.** Check: each page has its own.
  - Done 23 Dec 2026: each page has its own title and description
- [x] **11.2 Link preview picture.** The finished cappuccino with your name. Check: 1200 by 630.
  - Done 23 Dec 2026: 1200 by 630, the finished cappuccino beside the name
- [x] **11.3 Browser tab icon.** Check: readable at 16 pixels.
  - Done 23 Dec 2026: the mug from above with the M, looked at at 16 pixels
- [x] **11.4 Site map and "page not found" page.** Check: a wrong address shows a way home.
  - Done 23 Dec 2026: a wrong address gives a 404 page with a way home. Every address in the site map opens
- [x] **11.5 Rewrite the README.** Check: its commands work.
  - Done 23 Dec 2026: rewritten for this version. test, typecheck and build all run
- [x] **11.6 Check the CV file.** Check: no phone number in it.
  - Done 23 Dec 2026: read the text inside the PDF: no phone number

## 12. Final checks

- [x] **12.1 All automatic tests, types and build.** Check: all pass.
  - Done 23 Dec 2026: 19 tests, the type check and the build pass
- [x] **12.2 Every link and button.** Check: none broken.
  - Done 23 Dec 2026: 20 links checked, none broken inside the site. orbitax.com, GitHub and Dribbble open. LinkedIn refuses automatic checks, so click that one yourself
- [x] **12.3 Keyboard only.** Check: everything can be reached, and the focus is always visible.
  - Done 23 Dec 2026: 16 stops on the home page and 20 on the checkout story, focus always visible
- [x] **12.4 Accessibility scan on every page.** Check: no problems.
  - Done 23 Dec 2026: no problems on 5 pages, laptop and phone. The home page was scanned at 13 scroll stops
- [x] **12.5 Lighthouse on a phone setting.** Check: accessibility 100, speed score written down.
  - Done 23 Dec 2026: phone setting: accessibility 100, best practices 100, SEO 100, performance 79 on the home page and 100 on the checkout story. Laptop setting: performance 95
- [x] **12.6 Animations off.** Check: every page.
  - Done 23 Dec 2026: home, three stories and the 404 page. The finished mug sits still
  - Changed 24 Dec 2026: with reduced motion on, the home page now looks the same as with it off (9 stops at 1440 and 390 wide, no difference).
- [x] **12.7 Firefox.** Check: the whole home page.
  - Done 23 Dec 2026: Firefox 162: whole home page at laptop and phone size, and two stories. No errors
- [ ] **12.8 Needs Mahide: a real phone.** An iPhone if possible, because Safari cannot be tested on this computer.
- [x] **12.9 Read every word once more.** Check: facts against the CV, no long dashes.
  - Done 23 Dec 2026: read against the CV. No long dashes

## 13. Publish

- [ ] **13.1 Decide if this plan should be public.** The repo is public, so this file would be too. Check: kept or left out on purpose.
- [ ] **13.2 Show the full change and the commit message.** Check: Mahide says yes to that commit.
- [ ] **13.3 Needs Mahide: turn on GitHub Pages.** Settings, Pages, Source: GitHub Actions.
- [ ] **13.4 Push.** Only after a yes. Check: the deployment turns green.
- [ ] **13.5 Open the live site.** Check: every page and link at https://mahidehassan.github.io.
