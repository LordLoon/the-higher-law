# The Higher Law

World-building notes for a Pathfinder 2e campaign, written in Obsidian and published with Quartz to GitHub Pages.

- Site: https://lordloon.github.io/the-higher-law
- Vault: open `source/content` as an Obsidian vault.
- Publishing: commit and push with the Obsidian Git plugin. GitHub Actions builds and deploys every push to `main` in about 2 to 3 minutes. If a change doesn't show up, check the Actions tab for a failed run.

All paths below are relative to `source/content` unless they start with `source/`.

## Pages

**Add a page:** copy a note from `templates/` (Person, Place, Faction and so on) into the right folder and fill it in. Keep the `> [!infobox]` block at the top; it becomes the box on the right.

**Hide a page from the site:** set `draft: true` in its frontmatter. It stays in the vault but is not published. Don't link to a hidden page from a public one: the link shows up as a dead link and gives the name away.

**Rename or move a page:** do it inside Obsidian, which updates every link to it.

**Link to a page:** `[[Page Name]]`. To show different text, use `[[Page Name|shown text]]`. To link to a heading, use `[[Page Name#Heading]]`.

**The to-do list:** `Misc/TODO.md`. It is hidden from the site.

## Pictures

**Replace a placeholder:** pages with no art show a pink-and-yellow `placeholder.svg`. Put the new image in `assets/paizo/` (Paizo art) or `assets/art/` (public-domain paintings). In the page's infobox, change `![[placeholder.svg]]` to `![[your-file.jpg]]`. Add a credit line under it, as other pages do, and a row in `Misc/Art Credits.md`.

**Paizo art rules:**
- Use only images tagged "Paizo CUP" on PathfinderWiki.
- Never use photos of miniatures.
- Never crop or recolor them.

**The journey map:** `assets/maps/southwest-avistan.svg` is a rough stand-in. A painted map can replace it if it keeps the same 1000 × 700 shape, so the markers still line up.

## Home page

The home page is `index.md`.

**"Currently at" line:** edit the line with `thl-quest-kicker`, for example `Currently at Kantaria Outpost ✦ Forming a Party`.

**Board notices:** each notice is one `<a class="thl-notice ...">` line. You can change these parts:
- `href`: the page it opens.
- `<b>...</b>`: the title. The text after it is the body.
- Size: `sz-s` (small), `sz-m` (tall), `sz-w` (wide), `sz-l` (large).
- Nail colour: `pin-red`, `pin-black`, `pin-brass` or `pin-iron`. The colour has no meaning.
- Stamp: add `<span class="thl-stamp thrune"></span>` for the crown's writings, `lantern` for Lamplighter notices, or `unverified` for rumors.
- `style`:
  - `--r`: tilt.
  - `--dx` and `--dy`: nudge.
  - `--w`: width.
  - `--js` and `--al`: where the notice sits in its space.
  - `--i`: the order it gets pinned in.
- Keep the board to about 10 notices.

**Quote carousel:** add a bullet to `Misc/Homepage Quotes.md`. For a quote with a speaker, write `Quote text -- Who said it`.

**Opening animation timing:** the variables at the top of the "Home: the Lamplighters' Board" section in `source/quartz/styles/custom.scss`:
- `$thl-ignite`: when the lantern lights.
- `$thl-fly`: when the lantern rises.
- `$thl-board`: when the board appears.
- `$thl-pin`: when the first notice is pinned.
- `$thl-step`: the gap between notices.

**Bring back the old home page:** it is saved at `Misc/Home Designs/0 - Original Home.md`, with steps at the top.

## Journey and missives

**After a session, update the journey:** in `00 Home/Your Journey So Far.md`:
1. Add any new place to the "Places on the map" table. X runs 0 to 1000 left to right, and Y runs 0 to 700 top to bottom.
2. Add the event to "The journey" table. For *Who*, use a character's name, or `Party` for everyone.

The map and timeline redraw themselves from the two tables.

**In-character crown writings:** add a page to `13 Cheliax Missives/`. Put the text in a `> [!missive]` callout, which gives it the dark parchment look. Add a "What the broadsheet leaves out" section for the facts.

## Look and feel

- Fonts and colours: `source/quartz.config.ts`.
- All custom styling: `source/quartz/styles/custom.scss`.
- Home page scripts (opening, carousel, random page, journey map): `source/quartz/components/scripts/homehero.inline.ts`.
