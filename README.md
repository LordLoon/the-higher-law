# The Higher Law

World-building notes for a Pathfinder 2e campaign, written in Obsidian and published with Quartz to GitHub Pages.

- Site: https://lordloon.github.io/the-higher-law
- Vault: open `source/content` as an Obsidian vault.
- Publishing: commit and push (see task 5 below). GitHub Actions builds and deploys every push to `main` in about 2 to 3 minutes. If a change doesn't show up, check the Actions tab for a failed run.

All paths below are relative to `source/content` unless they start with `source/`.

## Most common tasks

### 1. Create a page

1. In Obsidian, copy a note from `templates/` (Person, Place, Faction and so on) into the right folder.
2. Rename it to the page title and fill it in. Keep the `> [!infobox]` block at the top; it becomes the box on the right.
3. Link to it from other pages with `[[Page Name]]`.

To keep it off the site while you work on it, set `draft: true` in its frontmatter.

**Sidebar format for people.** Use these rows, in this order, and leave out any that are unknown: Titles (current, then former), Ancestry, Status, Born, Location, Factions, Faith, Family, Marks, Arms, Knowledge. The Person template has them. The full rules for each row are in `CLAUDE.md` under "Sidebar formats".

**Every other page type has a set sidebar too.** Its template lists the rows in order: Place, Faction, Nation, Noble House, Hellknight Order, Deity, Devil, Event, Item, Creature, Concept and Rumor. Leave out rows you can't fill, and don't add new ones: put the extra fact in the page text.

### 2. Edit a page

- Open the note in Obsidian and edit it. The site matches the vault after the next push.
- Links: `[[Page Name]]`, `[[Page Name|shown text]]`, or `[[Page Name#Heading]]` for a heading.
- Rename or move a page inside Obsidian, which updates every link to it.
- Hide a page: set `draft: true`. `Misc/Draft Pages.md` lists every draft page; the site's All Pages page lists every published one. Don't link to a hidden page from a public one: the link shows up dead and gives the name away.

### 3. Update the home board

Open `index.md` (the home page).

**Change a notice's text:** each notice is one line starting `<a class="thl-notice`. The title is between `<b>` and `</b>`; the text after it is the body. Change `href="./..."` to point it at a different page, using the page's web address without the site part, for example `./05-Places/Kantaria/Kantaria`.

**Replace a notice:** copy an existing notice line, then change its `href`, title and text. Keep the board to about 10 notices.

**Change how a notice looks:**
- Size: `sz-s` (small), `sz-m` (tall), `sz-w` (wide), `sz-l` (large).
- Nail: `pin-red`, `pin-black`, `pin-brass` or `pin-iron`. Mix them; the colour means nothing.
- Stamp, placed right after the opening tag (or none):
  - `<span class="thl-stamp thrune"></span>` for the crown's writings.
  - `<span class="thl-stamp lantern"></span>` for Lamplighter notices.
  - `<span class="thl-stamp unverified"></span>` for rumors.
- Inside `style="..."`:
  - `--r`: tilt.
  - `--dx` and `--dy`: nudge.
  - `--w`: width.
  - `--js` and `--al`: where the notice sits in its space.
  - `--i`: the order it gets pinned in (0, 1, 2…).

**"Currently at" line:** edit the line with `thl-quest-kicker`, for example `Currently at Kantaria Outpost ✦ Forming a Party`.

### 4. Update the quote carousel

The quotes under the home board come from `Misc/Homepage Quotes.md`.

- **Add a quote:** add a bullet, one quote per bullet: `- The law of empires is written in ink.`
- **Add who said it:** put ` -- ` (space, two hyphens, space) between the quote and the speaker: `- A verdict can be bought. -- Mags Tellerin`
- **Remove a quote:** delete its bullet.
- **Change the order:** move the bullets. They show top to bottom.
- **Change how long each quote shows:** edit `intervalSeconds: 10` in `source/quartz.layout.ts`.

Only top-level bullets count. Don't use quote marks; the page adds them.

### 5. Commit and publish from the terminal

From the repo folder (the one with this README):

```sh
git pull                        # get any changes made elsewhere first
git add -A                      # stage everything you changed
git commit -m "Add House Vasvion page"
git push                        # the site rebuilds in 2 to 3 minutes
```

To see what you changed before committing, run `git status`. If the site doesn't update, run `gh run list -L 1` or check the Actions tab on GitHub for a failed build.

## Pictures

**Replace a placeholder:** pages with no art show a pink-and-yellow `placeholder.svg`. Put the new image in `assets/paizo/` (Paizo art) or `assets/art/` (public-domain paintings). In the page's infobox, change `![[placeholder.svg]]` to `![[your-file.jpg]]`. Add a credit line under it, as other pages do, and a row in `Misc/Art Credits.md`.

**Paizo art rules:**
- Use only images tagged "Paizo CUP" on PathfinderWiki.
- Never use photos of miniatures.
- Never crop or recolor them.

**The journey map:** `assets/maps/southwest-avistan.svg` is a rough stand-in. A painted map can replace it if it keeps the same 1000 × 700 shape, so the markers still line up.

## More home page settings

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

**In-character crown writings:** add a page to `13 Cheliax Missives/`. Put the text in a `> [!missive]` callout, which gives it the dark parchment look.

## Look and feel

- Fonts and colours: `source/quartz.config.ts`.
- All custom styling: `source/quartz/styles/custom.scss`.
- Home page scripts (opening, carousel, random page, journey map): `source/quartz/components/scripts/homehero.inline.ts`.
