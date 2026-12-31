# The Higher Law: notes for Claude

A Pathfinder 2e campaign wiki (Cheliax, the Hellfire Crisis era, ~4726 AR). The content is an Obsidian vault, published with Quartz v4.4.

**Keep this file current.** When you learn something a later session would need (a quirk, a convention, a decision the GM made), add it here in the same commit as the work.

## Deploy and workflow

- The repo is public. The players only use the website, never the repo.
- Commit and push straight to `main`. GitHub Actions (`.github/workflows/ci.yaml`) builds and deploys to GitHub Pages in about a minute.
- Watch a deploy: `gh run watch $(gh run list -L1 --json databaseId -q '.[0].databaseId') --exit-status`
- There are no local `node_modules`, so a local Quartz build doesn't work. Instead:
  - Syntax-check a script with `npx -y esbuild@0.24 <file.ts> --loader:.ts=ts --outfile=<scratch>/x.js`
  - Let CI do the real build, then check the live site, e.g. with Playwright headless screenshots run through `uv run --with playwright`. Chromium may need `libnspr4`, `libnss3` and `libasound2t64` extracted without sudo (`apt-get download` + `dpkg-deb -x`) and pointed at with `LD_LIBRARY_PATH`.
- To find broken links after a big change, crawl the live site from the home page and follow every internal `href`/`src`.
- When you finish a piece of work, tell the GM the live URL of the page to check.

## The world bible: read it first

- `source/content/private/GM - World Bible.md` (gitignored, local only) holds the GM's own vision: themes, tone, voice, what is canon, what is secret, and audit answers. Read it before writing or rewriting any page. Where a page disagrees with it, the bible wins.
- The GM wrote the build spec the wiki grew from, but much of the wording and many details were filled in by AI. The GM is auditing every page against the bible. Flag invented details as invented; don't add new ones without saying so.
- Keep pages short: one or two paragraphs for most people and places.
- Place infoboxes: Type, Location (one linked place; no separate Region row), **Major factions**, Knowledge, Place type, Population, Ruler, **Minor factions** (only those not in Major), Status, Atlas. A building's Location is its town. Frontmatter keys stay `factions` (major) and `factions_present` (minor).
- Art captions for in-world paintings use `<em>Title</em>, by <a href="./...">Painter</a>.` (see Jarbati and Matej Bednar).

## Banned: AI flourishes

The GM hates these. Never write them, and cut them wherever you find them. A page should state facts plainly, then stop.

- **Pointlessly specific sensory details:** "the doorframe is worn smooth at shoulder height by six centuries of pilgrims' hands"; "ink in the cracks of his knuckles"; "barroak rafts lashed six deep"; "Pleasant and damp-handed."
- **Quirky closing lines and lingering images:** "The old letters show through when it rains."; "a clean square of paler stone that every soldier walks under"; "the stone fingers close on nothing"; "Everyone in Kantaria knows why the soldiers are here."
- **Magical-twee touches:** lamps "that cast shadow instead of light"; "children dare each other to go in and come out with a handful".
- **Invented micro-hooks and procedures:** a rat-catcher posting "on the board for three years"; a clerk who writes down every pilgrim's name; bells "rung in order" when riders come; an ore scale for weighing bounty proof; red and black nails; house rules.
- **Fake-poetic rhythm:** "quiet at noon and busy after dark".

- **Tacked-on spooky rumor boxes:** `> [!rumor]` callouts with a ghost or an undead remnant ("A ghost dog named Exemplar still howls in the courtyard"; "The Crux did not stay dead... a lictor in burned plate who still gives orders").
- **Editorial jabs and invented feelings:** "and he does it badly"; "The Yoke feels its claim stepped on."
- **Cute rituals:** "Kantaria's dwarves come in before dawn, before she is awake, and touch it."
- **Telling the players their own story:** "and the party's home".

Test: if a detail doesn't help a player understand who or what this is, or give the GM something to use at the table, cut it.

## Naming people and places

The GM can spot AI-made names, and hates them. Every name you invent must look as if it came from canon or from a real-world record, never from a fantasy name generator.

**Where names come from**

- **Canon first.** If PathfinderWiki has a fitting name (a real NPC, house, clan, place), use it before inventing one.
- **Chelaxians:** biblical names, or old English and old French ones (Hosea Whitlock, Corisande, Barzillai, Abrogail). Not Italian. Surnames are plain trades, places or old family names (Whitlock, Stought, Wrens).
- **Dwarves:** short, hard Germanic or Norse given names (Otho, Hulda, Brokk). Clans follow canon form: one word, often a trade or a stone (Molgrade, Ashgrade).
- **Places are named the way real places are:** after a founder or family (Taggun Hold, after Mayor Taggun), after a plain feature (Gemcrown Bay, Lake Sorrow), or after what happened there (Hardship's Hearth, Inheritor's Square). A dwarven hold takes its founder's or clan's name, like canon's Highhelm, Janderhoff and Taggun Hold.
- **Look it up.** Before using a new name, search PathfinderWiki to make sure it doesn't clash with a canon thing, and say in the commit and report that it is invented.

**Names to avoid (AI favorites)**

- Element-plus-noun compounds: Cinder-, Ember-, Ash-, Shadow-, Storm-, Frost-, Iron-, Raven-, Thorn-, Moon-, Star-, Dusk-, Night- joined to -hold, -fall, -spire, -haven, -reach, -vale, -crest, -moor, -wick, -mere (Cinderhold, Emberfall, Ravenmoor, Duskhaven, Stormreach). Canon names of this shape are fine; invented ones are not.
- Given names: Elara, Elaris, Lyra, Kael, Kaelen, Seraphina, Lysandra, Elowen, Caelum, Liora, Aria, Talia, Nyx, Zephyr, Aldric, Sylas, Orin, Riven, Varek, Isolde, Rowan, and anything that sounds like them (soft vowels, -ael, -ara, -ion endings).
- Surnames: Thorne, Blackwood, Ashford, Nightshade, Stormwind, Vale, Grey, Hale, Voss, Crowe, Sterling, Holloway, Kestrel.
- Apostrophes in invented names (Xal'thar), and names that announce the job (a smith called Hammerstrike, a spy called Shade).
- Invented epithets and titles ("the Unbroken", "the Whisper"). Use a canon title or none.

## Banned: AI grammar habits

Write the way the GM writes: plain sentences that state a fact and stop.

- No em dashes. Use a comma, a colon or a new sentence.
- No "not X, but Y" or "less X than Y" contrasts set up for effect.
- No lists of three by habit ("brave, loyal and true"). Use as many items as there are.
- No participle tails that add a judgment (", leaving the town forever changed").
- No dramatic fragments ("Silent. Watching.") and no one-line paragraphs for effect.
- No "Some say... others say..." pairs, "It is said", "Few know that", or "Whispers speak of" unless the page really is a rumor.
- No stock words: testament, tapestry, echoes, whispers, looms, stands as, steeped in, ever-present, where X meets Y, a reminder that.
- No hedges and softeners that carry no doubt: perhaps, somewhat, arguably, it seems.
- No closing line that sums up or sets a mood. End on the last fact.

## GM secrets: what players must never see

- Pages with `draft: true` are never built (the `RemoveDrafts` filter). GM-only notes live in drafts: `Misc/TODO.md`, `Misc/GM - Events to Come.md`, `Misc/Draft Pages.md`, and others.
- `source/content/private/` is gitignored, for secrets that shouldn't even be in the repo.
- Player character backstories hold private secrets. Wyatt's, for example, covers his scars, his devotion to Arazni, and his suspicion of his imp. Put only public-safe facts on published pages.
- Future war events go in `GM - Events to Come.md` as ready-to-paste rows, never on the Atlas. Players can show the Atlas's data tables.
- Tags come from frontmatter. Only add a `status/dead` tag when the page already shows that status publicly.

## GM Notes page (password-locked)

- `https://lordloon.github.io/the-higher-law/static/gm-notes.html` holds every GM-only page (all of `private/` plus every `draft: true` page), encrypted with AES-GCM in the browser. It is not linked anywhere and is marked noindex.
- The password is in `source/content/private/.gm-password` (gitignored). CI can't build the page because `private/` isn't in the repo.
- **Always rebuild it in the same commit whenever you change the world bible, anything in `private/`, or any `draft: true` page** (including `Misc/TODO.md` and `GM - Events to Come.md`), then commit `source/quartz/static/gm-notes.html`:
  `uv run --with cryptography --with markdown python3 scripts/gm_notes.py`
- It is built for session prep around `private/GM - Prep Book.md`: Ideas Inbox, At the Table Now, The Party (dossiers), Secrets, Open Hooks, Still Undecided, then Coming Events, Party Mentions, Unpublished Pages and World Notes. Each `## ` heading in the Prep Book is a card, filed by `PREP_SECTIONS` (prefixes "Secrets: ", "Hooks: "). World Bible headings are filed by `BIBLE_SECTIONS`; "skip" leaves build notes and decision logs out. `SKIP_FILES` leaves out the TODO, reviews, diffs and cut AI pages.
- **Keep the Prep Book current.** Every time the GM decides a secret, a hook or an open question, add it to the right Prep Book heading in the same commit (and remove it from Still Undecided when settled). Items the GM drops in the Ideas Inbox get filed under the right heading on the next pass.

## Player characters

- A new character goes through the `/new-character` skill (`.claude/skills/new-character/`): collect, check, GM review, write, verify. Nothing is written before the GM approves the review.
- Each character has one private dossier, `private/Party/GM - <Name>.md`, shown as a card under "The Party" on the GM Notes page. New facts, decisions and arc ideas about a character go there; the Prep Book keeps a short entry. The "GM - " prefix stops `[[<Name>]]` links from hitting the dossier instead of the public page.
- A dossier's `mentions: [...]` frontmatter lists the names the GM Notes page collects under Party Mentions.
- GM decisions (Dec 2026): birth year and birthplace are public by default; ancestry stays off party pages for now; no player questionnaire.

## Bellflower ARG (hidden puzzle)

- Entry: a faint `<span class="bf-door">❀</span>` on the Bellflower Network page opens `/bellflower-tiller.html` (riddles and passcode box). The three answer pages (Desna, Westcrown, Andoran) each hold a `bf-mark` flower that shows its code on hover or tap. Styles in `custom.scss`, the door's click handler in `homehero.inline.ts`.
- `scripts/arg_build.py` builds both hidden pages from `Misc/ARG - Bellflower Safehouse.md` (draft) during CI, after the Quartz build. The secret page's file name comes from a hash of the passcode, so the message page never contains the answer. They are outside Quartz, so search, the explorer and The Web never see them.
- If the passcode changes, change the three `data-c` codes on the answer pages to match.

## Content layout (`source/content/`)

```
00 Home         Atlas, The Web, Your Journey So Far, Gallery, All Pages, home index
01 Campaign     Player Introduction, Calendar, Sandbox and Tone, Party/, Sessions/
02 Lamplighters The guild (the party's employer): Code, Chapters, Founders, Kantaria Outpost
03 World        People/ Places/ Factions/ Religion/ History/ Rumors/
04 Lore         Artifacts/ Bestiary/ Quotes/ "Letters and Missives"/ (shown as "Letters & Missives")
Misc            GM-only drafts, plus Homepage Quotes
assets/         art/ maps/ paizo/ portraits/ (256px head crops for family trees)
templates/      Obsidian templates, with tag lines filled in
```

- Folders are numbered so the explorer sorts them; each folder's `index.md` title is what's displayed.
- Page URLs are slugs: spaces become `-`, and `&` becomes `-and-`, so avoid `&` in folder names.
- Some code checks exact slugs: `00-Home/The-Atlas`, `00-Home/The-Web`, `00-Home/Your-Journey-So-Far`, `00-Home/All-Pages`, `03-World/History/Timeline`, `*-Family-Tree`. If you move one of these pages, update `custom.scss`, `homehero.inline.ts`, `AllPages.tsx` and `HomeHero.tsx`.

## Page conventions

- Frontmatter includes `type`, `region`, `location`, `factions`, `connections`, `status`, `knowledge` (common/regional/rumor/lamplighter), `canon`, `publish`, `draft`, `description` and `tags`.
- An `> [!infobox] Title` callout holds a table, and `> [!stub] Stub` marks an unfinished page.
- **Tags** use these prefixes, and The Web groups its tag filters by them:
  - `type/` (person, place, faction, deity, event, concept, rumor, artifact, creature, party, quote, session)
  - `region/` (cheliax, menador, kantaria, heartlands, longmarch, isger, ...)
  - `faction/` (noble-house, hellknights, company, nation, church)
  - `status/` (dead, destroyed, missing)
  - `canon/` (origin, shown as "Origin" on The Web): `canon/pathfinder` = Paizo canon with little or no change; `canon/mixed` = Paizo canon with the GM's changes or campaign additions (Iomedae, Worldwound, Heart's Edge, the Hellknight orders); `canon/campaign` = made for this table (Order of the Yoke, Yoke of Man, Matej Bednar). Every new page gets one. If you add campaign material to a `canon/pathfinder` page, switch it to `canon/mixed`.
  - plain topic tags (stub, family-tree, warshards, in-character)
- Wikilinks resolve by shortest path (`markdownLinkResolution: "shortest"`). If two files share a name, such as an image in both `assets/art/` and `assets/portraits/`, embed the full path (`![[assets/art/x.webp]]`).
- In raw HTML in a page, write links from the vault root (`./03-World/...`, `../assets/...`); Quartz rewrites them.
- Inside a table, escape the pipe in a wikilink: `[[Page\|text]]`. Quartz escapes it for you in plain tables, but not in callout tables (`> |`), so always escape there. Wikilinks inside raw HTML and markdown inside an alias (`[[X|*X*]]`) are not parsed: use `<a href>` and `*[[X]]*`. Run a link crawl after big edits; it also flags literal `[[` left on pages.
- The writing is plain and direct: no em-dashes, no filler. Canon facts come from PathfinderWiki, and invented facts are allowed for the table, but say which is which in commits and when reporting to the GM.
- PathfinderWiki lookups: `https://pathfinderwiki.com/w/api.php?action=parse&page=X&prop=wikitext&format=json&formatversion=2&redirects=1`

## Sidebar formats (infobox rows)

Every sidebar follows the set format for its page type, in this row order. Leave out a row when nothing is known (Status is the one row a person always has). Don't add new row names: if a fact has no row, it goes in the page text. When a format changes, update this section, the page's template in `templates/` and the README together.

**People** (`type: person` and `type: character`; GM approved, Dec 2026):

| Row | Contents |
|---|---|
| Titles | Current first, then former with "(former)", separated by semicolons. Jobs and epithets count: "Innkeeper of [[The Day]]", "Boneclaw". Name the order or place: "Lictor of the [[Order of the Pike]]". A dead person's last titles are not "(former)" |
| Ancestry | "Dwarf", "Human (vampire)". Creatures too: "Balor" |
| Status | Alive, Undead, Dead, Missing or Unknown, with the year, age, place or cause if known: "Dead (4672 AR, age 74)" |
| Born | Year and place, with the current age if alive: "4692 AR (age 34)". Ages count from 4726 AR; update them when the campaign year changes |
| Location | Where they live now. "From X" when only the origin is known. Dead: tomb or last home |
| Factions | Orders, guilds, churches, noble house; "(former)" where needed |
| Faith | Their god |
| Family | Name, then the relation: "[[Decimus Brightburn]] (brother, dead)". Only relatives who matter |
| Marks | Scars, missing limbs, tattoos, holy marks. Only from the page text or the GM, never read off a portrait |
| Arms | Named weapons and armor only |
| Knowledge | common, regional, rumor or lamplighter |

No Type, Region, Profession, Formerly, House, Home or Connections rows. Birth and death years come only from canon or the GM; never invent one.

**Every other type** (GM approved, Dec 2026). Rows in order; Knowledge is last except where shown. No Type, Region or Connections rows outside places.

| Page | Rows |
|---|---|
| Faction, guild, church, clan | Kind, Leader, Seat, Part of, Goals, Faith, Allies, Notable members, Status, Faction tier, Knowledge |
| Nation (`Factions/Nations/`) | Government, Leader, Seat (the capital), Goals, Status, Faction tier, Knowledge, Atlas |
| Noble house | Rank, Leader, Seat, Archduchy, Known for, Notable members, Status, Faction tier, Knowledge |
| Hellknight order | Lictor, Citadel, Focus, Reckoning (label links to [[Reckonings]]), Stance, Notable members, Status, Faction tier, Knowledge |
| God | Titles, Areas of concern, Symbol, Realm, Standing in Cheliax, Status, Knowledge |
| Devil (`Religion/Devils/`) | Titles, Rank, Areas of concern, Realm, Serves, Once served, Status, Knowledge |
| Event | Date, Place, Part of, Sides, Outcome, Knowledge |
| Item | Kind, Maker, Made, Bearer (current, then former), Location, Faith, Status, Knowledge |
| Creature | Kind, Found in, Knowledge |
| Concept | Kind, Used by, Date, Knowledge |
| Rumor | Location, About, Knowledge |
| Place | Type, Location, Major factions, Knowledge, Place type, Population, Ruler, Minor factions, Status (only if ruined or destroyed), Atlas |

- The Hellbreakers League sits in the Nations folder but uses the faction rows. The Order of the Crux uses the order rows.
- Gods' symbols and realms come from PathfinderWiki.

## Interactive features

All of these are in `source/quartz/components/scripts/homehero.inline.ts` (one `nav` listener each, cleaned up with `window.addCleanup`), styled in `source/quartz/styles/custom.scss`.

- **Journey map / Atlas** read tables on their own pages:
  - Places, a `## Sessions` table (Session | Places, comma-separated), and a `## War front` table (Name | Type | Points | Date | Show | Page | Note).
  - The war layer can be switched off with `data-war="off"` or the Show column.
- **Atlas deep links:** `The-Atlas#at-<marker name slug>` flies to that pin and opens its card. Every page with an Atlas pin has an infobox row `> | **Atlas** | [[The Atlas#at-kantaria\|Show on the Atlas]] |`. Places inside a town link to the town's pin and get no pin of their own. Add the row to every new mapped page. Off-map places (Jarbati, Vudra, Numeria, Shackles, Avistan, Anchor's End) have none.
- **Timeline** (`[data-timeline]` on `03-World/History/Timeline`): reads the first table after the host plus the table under `## The campaign`. A **bold** date marks "now". Eras come from `data-eras="Name|from|to;..."`. The page opens full-window.
- **Family trees** (`03-World/Factions/Noble Houses/* Family Tree.md`): each tree is one `> [!family]` callout holding a nested list. The page opens full-window, and the tree can be zoomed, panned, folded, and traced (click a person to light their line).
  - Each item: `- ![[assets/portraits/x.webp]] [[Name]] *role text*`, or `**Name**`, or `**UNKNOWN** *role*` for a gap in the record.
  - Put `† ` at the start of an item to mark the person dead: a skull over the portrait.
  - End an item with `⚭ Spouse Name` (the name exactly as it shows on the spouse's card) to draw a dotted gold marriage line. Their children, listed under either spouse, sit centred under the couple and drop from the middle of the line.
- **The Web** (`web.inline.ts`): a graph of every page, with nested folder filters (all open by default), coloured by subfolder by default, with tag chips grouped by prefix. Origin (`canon/`) is its own filter section with checkboxes (and a Color by option), not tag chips; site pages and folder indexes have no origin and sit under "No origin tag".

- **Home page campaign state** (`index.md`): the board's kicker is always "Party Location - Month Year - What Doing", with the location linked. The "Last Session" notice links the newest session page. Update both whenever a session is added.
- **Atlas war deep link:** `The-Atlas#war-latest` flies to the war row with the latest Date (Golarion month names are parsed). The home war feed links it.
- **Atlas search** (the magnifier button): lists every pin, plus war markers whose name has no pin, straight from the tables, so new rows are searchable with no extra work.
- **Atlas pin positions** follow PathfinderWiki's world map (audited Dec 2026). For a new pin, run `python3 scripts/atlas_xy.py "Page Name"` to get X and Y from the wiki page's embedded map (about 30 px of error; worse at the map's edges). The GM's own placements win: Ostenso, Jeni River and the cities printed on the map. Citadel Onus and Kradden's Hold are campaign places with no wiki position.
- **Atlas pins for draft pages** (Jeni River): keep the pin but leave the Page column empty, or players get a 404.
- **Home board layout:** a 6-column dense grid. `sz-l` notices take 2x2 cells, `sz-m` 1x2; keep the total a multiple of 6 cells. The Atlas and Timeline notices have their own styles (folded map, animated year rail).
- **Home war tracker** is hand-written HTML in `index.md`: four columns, so SVG x values are column centres (12.5, 37.5, 62.5, 87.5); Cheliax spans columns 1 and 2. The news feed is newest first. Canon gives only years for most war events; keep a month only where canon or a page already has one.
- **Home quote carousel** reads `Misc/Homepage Quotes.md`. End a bullet with ` -- [[Page]]` and the credit becomes a link. Keep Jarbati/Halfmortal quotes to about three so 4726 Cheliax leads.

### Quartz quirks to remember

- Tables are wrapped in `div.table-container`, so use `querySelector("table")`, not a sibling check.
- Callouts have `overflow: hidden`, and Quartz caps many elements at a `max-width` of 1500px. Full-window views need `max-width: none !important` and need to measure the window edges (see `bleed()`).
- `position: fixed` doesn't work for full-window views here. Hide the sidebars and stretch the element instead.
- Class names can collide: an old `.thl-timeline` style is limited to `:not([data-timeline])`. Check for existing rules before you reuse a class name.

## Open threads

- Open GM questions live in the Prep Book's "Still undecided" card (`private/GM - Prep Book.md`). Check it before asking the GM something.
- Art still wanted: Lands tiles for Taggun Hold and the Barrowood (no art yet, so no tile); crests for eight houses that show letter seals on the home page; the source book of the Order of the Glyph image (credited to Paizo only).
- `Misc/TODO.md` has only four sections (GM's choice): Family tree review, List of placeholders (one list, most important first), Gods missing a symbol or an image, Wiki porting progress, with an Index on top. Don't add others. When a page gets real art, delete its line; open questions go in the Prep Book.
- Galt's neutrality in the war is invented, not canon.

## Path of the Hellknight (GM's own copy)

- The GM owns *Path of the Hellknight* (Paizo, 2016) and allows its text and art to be used. The review and decisions are in `private/GM - Path of the Hellknight Review.md` and the bible section "Path of the Hellknight decisions". The book's art is in `assets/paizo/`, credited as "Art: Path of the Hellknight, © Paizo Inc.. Used under Paizo's Fan Content Policy."
- The GM's Godclaw replaces the book's: five members (Choaz, Miron Vagaul, Renrallie Dinyar, Tetvalus, Decimus Brightburn). The Jarbati war is called the Halfmortal War.
- Decimus went into the Abyss with Magnus; on the River Styx in the Midnight Isles he asked Magnus to find him there, and Baphomet took him in the next battle (not at Jarbati). Losing him set Magnus on destroying Baphomet; his last letter gave the Yoke its name. Miron, Renrallie and Tetvalus survived and were the Yoke's first knights (Tetvalus crippled).

## The Jarbati campaign as history (Dec 2026)

- `03 World/History/Halfmortal War.md` defines the war: the cults, the Sunfall Crisis, the Undying's siege, the crusade that closed the Worldwound (about 4638). Link it, not "the Worldwound Crisis", when a page means that war.
- Halfmortal pages each carry one real table quote (Dosseri's is invented). Real quotes from the old table come from the GM; never invent one without saying so.
- Promise of the Unyielding was the Hand of the Inheritor, who gave up Iomedae's heraldship at Jarbati; Kragnak took it. So in this campaign Galfrey is still queen of Mendev and never became herald (canon diverges).
- Halfmortal pages: the sidebar shows them late in life (`*-old.webp`), and the text holds their picture from the war, captioned "during the Halfmortal War" (GM, Dec 2026). Kragnak is the other way round: his sidebar was already the older one, so the added file is `kragnak-onyxborn-young.webp`.
- Yana: squire to knight commander, knighted by Kragnak, bore Serithtial, led the Mazebreakers; now Queen Galfrey's bodyguard and advisor, kept young by sun orchid elixir. Her spying for the council stays secret.
- Shamira (GM canon): fallen angel of Sarenrae, then Nocticula's second in the Abyss; after Nocticula ascended she took Asmodeus's contract and became a devil, a Queen of the Night.

## Art

- GM art goes in `assets/art/` with no credit line. Paizo art goes in `assets/paizo/` with a credit; if the book is unknown, "Art: © Paizo Inc.. Used under Paizo's Fan Content Policy."
- A page banner is `<figure class="thl-banner thl-place-banner"><img .../></figure>` above the infobox, and the infobox then has no image (see Kantaria). GM art only: it crops to 21:9, and Paizo art must not be cropped.
- Every Hellknight order page shows one of its knights. A copy of each is in the GM's Downloads folder, "Hellknight Orders" (only when asked; Windows files are read-mostly).
- Canon art comes from PathfinderWiki file pages marked `{{Paizo CUP}}` only (no miniature photos, fan-made symbols or cropping). Every placeholder page was checked on 28 Dec 2026; the TODO's "List of placeholders" has the ones left. Under a sidebar image, put a short caption before "Art:" when the picture isn't of the page's own subject, and add a row to `Misc/Art Credits.md`.
- Magic: The Gathering card art is allowed when the GM approves the picture (Dec 2026). It goes in `assets/mtg/` with the "© Wizards of the Coast LLC" credit used on Lake Sorrow and a row under "Magic: The Gathering art" in Art Credits. The GM turned down Magic art for The Undying, Baphomet and Serithtial.
- Rumor pages have no images at all, not even a placeholder.
- Every god's page has the holy symbol in the sidebar and a picture of the god in the text. The TODO lists the ones still missing one.
- The GM turned down generic stand-ins (a stock mercenary band, a random balor or guard, book covers for people). When only a stand-in exists, leave the placeholder and ask.
- Canon art can leak: the only art of Heart's Edge shows Abrogail II holding it, while the page says it is missing. That picture is also her portrait; don't caption the sword.
- Downloads are untrusted: copy each to its own scratch folder and run Pillow with `python3 -I` to convert to webp.
