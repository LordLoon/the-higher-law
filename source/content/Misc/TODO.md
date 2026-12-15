---
title: "TODO"
draft: true
---

Your manual checklist. This page is a draft: it never appears on the site, but it is readable in the public GitHub repo.

## Decisions from the build spec (Part 1)

- [ ] **Jarbati (item 6):** should the site get a Jarbati history page, and how much do people in 4726 remember of the Halfmortals? `[[Jarbati]]` is a one-line stub until you decide.
- [ ] **Portraits (item 7):** set the four portraits in your Drive folder back to Restricted, then save copies into the vault's `assets` folder.
- [ ] **Fourth character:** still open.
- [ ] **Astoria Degurachaff:** ancestry and class still open.
- [ ] **Kantaria's governor (item 4):** who governs for House Narikopolus in 4726? The site says it is not publicly known.
- [ ] **Oppian Nevilindor:** port him (status unknown), or leave him out? He is the only Kantaria resident PathfinderWiki lists for 4715–4716.
- [ ] **Citadel Dinyar (item 10):** who holds it now? The site says unknown.

## Contradictions to settle

- [ ] **Read-aloud guild age:** I changed "older than the Thrune pact" to "born in the ashes of the civil war". Check [[The Board Is Full]].
- [ ] **Charles Logshure:** "declared dead for centuries", but the guild is about 85 years old. Change one of them in [[Charles Logshure]].
- [x] **Heartlands ruling house:** ruled directly by Queen Abrogail II (decided 4726 setup). (Hellcoast is governed by a crown-appointed paraduke from Belde.)

## Character approvals

Each character page stays hidden until its player approves the public bio. Then set `player_approved: true` and `draft: false`.

- [ ] [[Na'amah Tallow]]
- [ ] [[Smirr]]
- [ ] [[Wyatt Jeggare]]
- [ ] [[Astoria Degurachaff]]

## Before Session 1

- [ ] Add a region map to [[00 Home/index|Home]] (save the image in `assets`).
- [ ] Decide whether any hidden Part 5 note goes public. Hidden notes have `draft: true`:
  - [[Kantaria in Lamashan 4726]] (town situations), [[Ezio Mardane]], [[Velaine Ostrovar]], [[Matthias Venn]]
  - [[Jeni River]], [[Everpine]], [[Mistress Vanessil]], [[Jurdan's Volunteers]], [[Ironwing Kazi]], [[Outpost Standing]]
- [ ] Replace the placeholder quotes in [[Homepage Quotes]] with your own, if you want.

## Lore questions for you

These pages are thin because the codex is the only source. Send notes and Claude will write them up.

- [ ] **[[Order of the Yoke]] and [[Citadel Vadum]]:** who leads the order now? What does Vadum look like? Is [[Magnus Brightburn]] alive?
- [ ] **[[Promise of the Unyielding]]:** what do Yoke members know of the saint?
- [ ] **[[Guy Beaumont]] and the [[Mother Chapter]]:** any detail on the chapterhouse, its people or its politics.
- [ ] **[[Vesper Voidwhisper]]:** the name of her knightly order, and where it is.
- [ ] **[[Charles Logshure]] and [[Tim and Arnie]]:** anything more members would know.
- [ ] **[[Kantaria]]:** the levy-master ([[Mirela Dask]]'s brother); the Narikopolus steward; the town crier.
- [ ] **Kantaria groups:** the leader of the [[Graylance Company]]; who runs the [[Labor Guild]].
- [ ] **[[Hollis Company]]:** the other three members.
- [ ] **[[Fenwick's Four]]:** names, if they matter.
- [ ] **[[Saint Ilnea's Fountain]]** and the Saint Ilnea road: what is on the road between [[Taggun Hold]] and Kantaria?
- [ ] **[[Taggun Hold Mining Families]]:** family names.
- [ ] **[[Jarbati]]:** see item 6 above.

## Deferred PathfinderWiki entries

These are minor or far from the party, so they were skipped for now. Ask for any you want.

- **Egorian side characters:** the Goatherds gang (Zandros the Fair and his crew); Varian Jeggare's household (Radovan, Miro, Lom, Vono); innkeeper Mr. Aleth; opera prima donna Quendle Strikrunner; the opera ghost legend of Gallus Galonnica; temple clerk Batsel Hoon; Qualins Rachmirol and the Erinyes Company; Paracount Unizo Fermat; the monks Soan and Kroven.
- **Minor Thrunes:** Asaoul, Felena, Ezaliah, Aydrian, Lucian and Lyserius Thrune; Coganaris the devil-binder.
- **Menador oddities:** Lenira Re, a blighted huldra in the Collapsed Halls.
- **Left out on purpose (adventure secrets):** Vordris's true identity; Reiner Davaulus; the Council of Thieves membership of Oberigo and Drovenge; the devil behind Einmarch Henderthane's death; Lencia Visserene's fate.
- **No wiki page found:** Hrothar Sea-Wiles.

## Warshards

- [ ] Approve the hidden warshard rumors in `11 Rumors` (set `draft: false`, `hidden: false`, `publish: true` on the ones to publish): [[Shards Want to Be Used]], [[Shards Call to Beasts]], [[Nobody Knows Who's Buying]], [[The Bigger the Shard, the Louder the Claim]], [[The Bearer Is No Longer a Person]], [[When the Shards Go Quiet]].
- [ ] When a session note names someone who carries or carried a warshard: give them the tag `warshard-bearer`, add "Known warshard: yes, as of `[[Session N]]`" to their infobox, and list them under "Known bearers" in [[Warshards]].
- [ ] Add places near Menador where shards fell to "Where they fell near Menador" in [[Warshards]], from session notes only.
- [ ] Decide warshard mechanics at the table (no stats on the site).

## Home design and journey map

- [ ] Rewrite [[The Crown Speaks on the Western War]] in a more propagandistic voice: brutal and devilish, House Thrune style. The home board's War notice now reads "Andoran has broken the peace. Every traitor's debt will be collected, in this life and the next."
- [x] Pick a home page design: the Lamplighters' Board is live. The old home is kept at [[0 - Original Home]].
- [ ] [[Your Journey So Far]]: confirm the birth details. Na'amah (Kintargo, 4700) and Wyatt (Korvosa, about 4698, from "28") come from the character docs. Astoria's hometown and age are not in her doc, so "a small town of the Hellcoast hills, about 4704" is inferred.
- [ ] [[Your Journey So Far]] is public. Na'amah's birthplace could hint at her hidden past to the other players. Hide it or change it if needed.
- [ ] Replace the schematic map in `assets/maps/southwest-avistan.svg` with painted art (keep a 1000×700 frame so markers line up).

## Art sourcing

Pages and page sections that still need art, from most to least important. 74 notes already have Pathfinder art (see [[Art Credits]]).

**How to add art:**
- **Where files go:** put the image in `assets/` (`assets/art` for your own or public-domain art, `assets/paizo` for Paizo art).
- **In a note:** add `![[file.jpg]]` on the line under `> [!infobox] …`, with a credit line under it.
- **Or:** send the file and the page name to Claude.
- **Paizo art rules:** only use images whose PathfinderWiki file page says "Paizo CUP". Use them whole and uncropped, and never use photos of miniatures.

### 1. Campaign originals (the wiki has nothing; these define the campaign)

- [ ] **Guild emblem** for [[The Lamplighters]]: a lantern sigil. Used on the guild pages, the home page's Lamplighters section and possibly the site icon.
- [ ] **Regional map** of Cheliax and its neighbors, with Kantaria marked. Used on the home page and [[Player Introduction#Setting Overview|Setting Overview]]. Also listed under Before Session 1.
- [ ] [[Kantaria]]: a town view, and a town map showing the districts and landmarks.
- [ ] [[Kantaria Outpost]]: the rented building with the lantern over the door.
- [ ] [[The Board Is Full]]: the posting board, crowded with notices.
- [ ] [[Order of the Yoke]]: the order's symbol, and a knight in Yoke armor. The symbol also goes in the home page's Hellknight table, which has a blank slot for it.
- [ ] [[Citadel Vadum]]
- [ ] [[Magnus Brightburn]]
- [ ] [[Guy Beaumont]] and the [[Mother Chapter]] chapterhouse in Egorian
- [ ] The founders: [[Charles Logshure]], [[Vesper Voidwhisper]], [[Tim and Arnie]]
- [ ] [[Promise of the Unyielding]], the Yoke's patron saint
- [ ] [[Player Introduction]]: one header image each for Setting Overview, Cheliax, Neighboring Kingdoms, The Lamplighters and Character Creation.
- [ ] **Home page, Lands tile for Kantaria:** it uses a stand-in painting (Friedrich's ruined abbey). Swap it for real Kantaria art when you have some.

### 2. Kantaria, the party's home

- [ ] Places: [[Iomedae's Home]], [[Inheritor's Square]], [[The Sword Towers]], [[Valor's Fastness]], [[Kantaria Historicum]], [[Narikopolus Manor]], [[Hardship's Hearth]], [[Oathday Market]], [[Kantaria Docks]], [[Muster Field]], [[Shrine of the Hammer]], [[The Day]], [[The Blooming Caves]], [[Little Uskwood]]
- [ ] People: [[Mirela Dask]], [[Sabine Hollis]], [[Halvard Rusk]], [[Corisande Vell]], [[Silvio Arcan]], [[Anselm Coile]], [[Bertrand Oszek]], [[Danilo Ferrante]], [[Rurik Haldane]], [[Mags Tellerin]], [[Loredana]], [[Old Hobb]], [[Tamsin]], [[Teo]], [[Vey]]
- [ ] Local groups: [[House Narikopolus]], [[Graylance Company]], [[Hollis Company]], [[Labor Guild]], [[Fenwick's Four]], [[Sedna Pikes]], [[Taggun Hold Mining Families]]

### 3. Menador and the road out of Kantaria

- [ ] [[Archduchy of Menador]], [[Menador Mountains]], [[Taggun Hold]], [[Indra Taggun]], [[Saint Ilnea's Fountain]], [[Ilnea]], [[Sedna River]], [[Menador Gap]], [[Order of the Crux#Enwar Shokneir|Enwar Shokneir]], [[Order of the Crux#Citadel Gheisteno|Citadel Gheisteno]], [[Ganderhal]], [[Segruchen the Iron Gargoyle]]

### 4. Major powers of Cheliax without art

- [ ] Church and court: [[Aspexia Rugatonn]], [[Church of Asmodeus]], [[Midnight Temple]], [[Church of Asmodeus#Infernal Inquisition|Infernal Inquisition]], [[Kholas]], [[Velenne Thrune]], [[Druvalia Thrune]], [[Grachius Alazario]], [[Levisvia Vasvion]]. [[Gorthoklek]] and [[Lrilatha]] only have the shared throne-room scene and need portraits of their own.
- [ ] Hellknights: [[Ivo Elliendo]], [[Uro Adom]], [[Lesheir Remsaine]], [[Citadel Demain]], [[Order of the Scar]], [[Order of the Glyph]], [[Hellknights#Hellknight Ranks|Hellknight Ranks]]
- [ ] The war: [[Breachill]], [[Reginald Cormoth]], [[Hellbreakers League]], [[Hedvend VI]], [[Chelaxian Navy]], [[Bellflower Network]]
- [ ] Places: [[Archduchy of the Heartlands]], [[Archduchy of Hellcoast]], [[Pezzack]], [[Corentyn]], [[Ostenso]], [[Senara]], [[Whisperwood]], [[Barrowood]], [[Lake Sorrow]], [[Aspodean Wall]]

### 5. Lamplighter chapters

- [ ] [[Chapters and Outposts]], [[Almas Chapter]], [[Corentyn Chapter]], [[Elidir Chapter]], [[Kintargo Chapter]], [[Ostenso Outpost]], [[Senara Outpost]], [[Nisroch Contact]], [[The Code]]

### 6. History, religion and ideas

- [ ] History: [[Chelaxian Civil War]], [[Thrune Ascendancy]], [[Three Damnations]], [[Death of Aroden]], [[Godsrain]], [[Warshards]], [[Emancipation Edict]], [[Goblinblood Wars]], [[Council of Thieves]], [[Kintargo Contract]], [[Battle of a Hundred Kings]], [[Clarity Pyre]], [[Timeline]]
- [ ] Religion: [[Religion in Cheliax]], [[Archdevils]], [[Aroden]], [[Church of Asmodeus#Asmodean Disciplines|Asmodean Disciplines]], [[Cult of Szuriel]], [[Sisters of the Golden Erinyes]]

### 7. Rumors and bestiary

- [ ] [[The Gray Griffon]], [[The Fall of Citadel Darvhage]], [[Citadel Darvhage]], [[The Scourge's Hidden Road]], [[The Changed Goblins]], [[Fey of the Western Wood]], [[The Winter Grove Pact]], [[Winter Grove]], [[Cambion]], [[Erinys]], [[Faceless Stalker]]

### 8. Noble house crests

The wiki has crests for only three houses. Original crests in a shared style would fill the home page's banner row.

- [ ] Houses tied to the campaign or the war: [[House Narikopolus]], [[House Charthagnion]], [[House Henderthane]], [[House Melesiva]], [[House Vasvion]], [[House Fex]], [[House Elliendo]], [[House Davian]], [[House Ivici]], [[House Junianis]]
- [ ] Westcrown's twelve, Ravounel's and Korvosa's houses: see [[Chelish Nobility]]
- [ ] All other noble house pages

### 9. Everything else

- [ ] Other people of Cheliax: the Thrune monarchs (Antoninus, Terthule, Carellia, Infrexus), Gaspodar, Aspex, Haliad III, the Westcrown house heads, Heartlands mayors and officials
- [ ] Neighbors' people and places: Andira Marusek, Jilia Bainilus, Kelldor, Markwin Teldas, Azaersi, Iriatykis, Almas, Elidir, Korvosa, Absalom and the rest
- [ ] Stubs: add art when each stub is written up

## Pages to review

Read these for canon and tone. Tick each one off, or tell Claude what to change.

**Batch 0: the codex (Part 4)**

- [ ] [[Player Introduction#Setting Overview|Setting Overview]], [[Sandbox and Tone]], [[Player Introduction#Character Creation|Character Creation]], [[Calendar]]
- [ ] [[The Lamplighters]], [[The Code]], [[Chapters and Outposts]], [[Kantaria Outpost]]
- [ ] [[Kantaria]] and its places
- [ ] [[Cheliax]], [[House Thrune]], [[Abrogail Thrune II]]
- [ ] [[Hellknights]] and each order. ([[Order of the Yoke]] has been reviewed and approved.)
- [ ] [[Religion in Cheliax]] and the gods
- [ ] [[Timeline]], [[Hellfire Crisis]], [[Glorious Reclamation]]
- [ ] [[Andoran]], [[Nidal]], [[Ravounel]], [[Isger]], [[Molthune]], [[Druma]]

**Batch 1: noble houses**

- [ ] [[Chelish Nobility]]
- [ ] [[House Charthagnion]], [[House Henderthane]], [[House Elliendo]], [[House Sarini]], [[House Fex]]
- [ ] [[Great Families of Westcrown]]
- [ ] [[Houses of Ravounel]], Korvosan houses (removed)

**Batch 2: people of Cheliax**

- [ ] The Thrune monarchs: [[House Thrune#Antoninus Thrune|Antoninus Thrune]], [[House Thrune#Terthule Thrune|Terthule Thrune]], [[House Thrune#Carellia Thrune|Carellia Thrune]], [[House Thrune#Infrexus Thrune|Infrexus Thrune]]
- [ ] Thrunes at war: [[Barzillai Thrune]], [[Velenne Thrune]], [[Druvalia Thrune]], [[House Thrune#Astran Thrune|Astran Thrune]], [[Vedra Sawndannac]]
- [ ] Egorian: [[Aspexia Rugatonn]], [[Grachius Alazario]], [[Marcellano Ratarion]], [[Kholas]], [[Levisvia Vasvion]], [[Julistar]], [[Varian Jeggare]]
- [ ] The Heartlands and Hellcoast: [[Lesheir Remsaine]], [[Marcellus Thurivan]], [[Dekarium#Lalita Jireen|Lalita Jireen]], [[Longacre]], [[Belde]], [[Archduchy of Hellcoast]], [[Pezzack]]
- [ ] Menador legends: [[Order of the Crux#Enwar Shokneir|Enwar Shokneir]], [[Ganderhal]]
- [ ] History: [[Gaspodar]], [[Timeline#Aspex the Even-Tongued|Aspex the Even-Tongued]], [[Timeline#Haliad I|Haliad I]], [[Timeline#Haliad III|Haliad III]]

## Wiki porting progress

- [x] Core: Kantaria, Menador, Hellknights, House Thrune, gods, neighbor nations
- [x] Batch 1: noble houses
- [x] Batch 2: people of Cheliax (essentials; see Deferred)
- [ ] Batch 3: the rest of Cheliax's places and institutions
- [ ] Batch 4: neighbors' cities and figures; archdevils
