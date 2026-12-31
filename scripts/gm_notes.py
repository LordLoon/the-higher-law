"""Build the password-locked GM Notes page.

Collects every GM-only page (source/content/private/*.md and every page with
`draft: true`), sorts it into sections, renders it to HTML, encrypts it with the
password in source/content/private/.gm-password, and writes
source/quartz/static/gm-notes.html (served at /static/gm-notes.html).

Run from the repo root after changing the bible or any draft:
  uv run --with cryptography --with markdown python3 scripts/gm_notes.py

The page is built around private/GM - Prep Book.md (secrets, hooks, undecided
things, ideas inbox): each of its "## " headings becomes a card, filed by
PREP_SECTIONS. Character dossiers in private/Party/ get one card each under
"The Party". World Bible headings are filed by BIBLE_SECTIONS ("skip" leaves
build notes out). Work lists and review files are left out by SKIP_FILES.
Unlisted headings fall into World Notes (the script prints them).
"""

import base64
import datetime
import html as htmllib
import json
import os
import re
from pathlib import Path

import markdown
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ROOT = Path(__file__).resolve().parent.parent
CONTENT = ROOT / "source" / "content"
OUT = ROOT / "source" / "quartz" / "static" / "gm-notes.html"
PASSWORD_FILE = CONTENT / "private" / ".gm-password"
SITE = "/the-higher-law/"
ITERATIONS = 600_000
BIBLE = "private/GM - World Bible.md"

PREP = "private/GM - Prep Book.md"
SECTIONS = [
    ("inbox", "Ideas Inbox"),
    ("now", "At the Table Now"),
    ("party", "The Party"),
    ("secret", "Secrets"),
    ("hooks", "Open Hooks"),
    ("undecided", "Still Undecided"),
    ("events", "Coming Events"),
    ("players", "Party Mentions"),
    ("drafts", "Unpublished Pages"),
    ("world", "World Notes"),
]

# Prep Book "## " headings (lowercase prefix) -> section key
PREP_SECTIONS = {"ideas": "inbox", "at the table": "now", "secrets": "secret",
                 "hooks": "hooks", "still undecided": "undecided"}

# Files left out of the page (work lists and build notes, not for the table)
SKIP_FILES = ("Misc/TODO", "Misc/Draft Pages", "private/GM - Path of the Hellknight Review",
              "private/GM - Hellknight Orders Diff", "private/GM - Hellknight Drafts",
              "private/GM - Order of the Yoke", "03 World/Places/Kantaria/Kantaria in Lamashan 4726",
              # Pages the GM cut (AI inventions kept as drafts)
              "03 World/People/Kantaria/Bertrand Oszek", "03 World/People/Kantaria/Halvard Rusk",
              "03 World/People/Kantaria/Ezio Mardane", "03 World/People/Kantaria/Mags Tellerin",
              "03 World/Places/Neighbors/Citadel Dinyar")

# World Bible "## " headings (lowercase prefix) -> section key
BIBLE_SECTIONS = {
    "what the campaign is": "world", "themes": "world", "cheliax at this table": "world",
    "the land": "world", "faith": "world", "no good kingdoms": "world",
    "the nobility": "world", "the wilds": "world", "lines and limits": "world",
    "rules for the writing": "world", "the lamplighters": "world", "kantaria": "world",
    "the hellfire crisis": "world", "hellknights": "world", "the jarbati campaign": "world",
    "warshards": "world", "the party": "world",
    # Build notes and decision logs: their secrets and hooks live in the Prep Book.
    "how the wiki reads": "skip", "where the wiki came from": "skip", "gm-authored canon": "skip",
    "big secrets": "skip", "noble houses": "skip", "round ": "skip", "kantaria rewrite notes": "skip",
    "hellknight decisions": "skip", "path of the hellknight decisions": "skip",
    "clan ashgrade": "skip", "the scalebearers corps": "skip",
}


def file_section(rel):
    if rel.startswith("Misc/GM - Events to Come"):
        return "events"
    if rel.startswith(("Misc/ARG", "03 World/Rumors/")):
        return "hooks"
    if rel.startswith("private/Party/"):
        return "party"
    if rel.startswith("private/"):
        return "secret"
    return "drafts"


def split_frontmatter(text):
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            return text[4:end], text[end + 4 :]
    return "", text


def slug(rel):
    s = rel[:-3] if rel.endswith(".md") else rel
    return re.sub(r"-+", "-", s.replace("&", "-and-").replace(" ", "-"))


def ident(text):
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def fix_lists(md):
    out = []
    for line in md.split("\n"):
        line = re.sub(r"^\t+", lambda m: "    " * len(m.group(0)), line)
        m = re.match(r"^( +)([-*+]|\d+\.) ", line)
        if m and len(m.group(1)) % 4 == 2:
            line = " " * (len(m.group(1)) * 2) + line[len(m.group(1)):]
        line = re.sub(r"^(\s*[-*] )\[ \] ", r"\1☐ ", line)
        line = re.sub(r"^(\s*[-*] )\[[xX]\] ", r"\1☑ ", line)
        out.append(line)
    return "\n".join(out)


def main():
    password = PASSWORD_FILE.read_text().strip()

    # Names to collect under Party Mentions: each dossier's `mentions: ["..."]`
    published, docs, party = {}, [], []
    for path in sorted(CONTENT.rglob("*.md")):
        rel = path.relative_to(CONTENT).as_posix()
        if rel.startswith((".obsidian", "templates")):
            continue
        fm, body = split_frontmatter(path.read_text(encoding="utf-8"))
        if rel.startswith("private/Party/"):
            m = re.search(r"^mentions:\s*(\[.*\])", fm, re.M)
            party += json.loads(m.group(1)) if m else [path.stem.removeprefix("GM - ")]
        if rel.startswith("private/") or re.search(r"^draft:\s*true", fm, re.M):
            if not rel.startswith(SKIP_FILES):
                docs.append((rel, body))
        else:
            published.setdefault(path.stem.lower(), slug(rel))

    # Entries: (section, group, title, anchor, markdown body, source file)
    entries = []
    for rel, body in docs:
        name = Path(rel).stem
        if rel in (BIBLE, PREP):
            table = BIBLE_SECTIONS if rel == BIBLE else PREP_SECTIONS
            parts = re.split(r"^## (.+)$", body, flags=re.M)
            for i in range(1, len(parts), 2):
                head, text = parts[i].strip(), parts[i + 1]
                key = next((table[k] for k in sorted(table, key=len, reverse=True)
                            if head.lower().startswith(k)), None)
                if key is None:
                    print(f"  unfiled heading in {name} -> World Notes: {head}")
                    key = "world"
                if key == "skip":
                    continue
                if rel == PREP:
                    head = re.sub(r"^(Secrets|Hooks): ", "", head)
                    head = head[0].upper() + head[1:]
                entries.append((key, "World Bible" if rel == BIBLE else "", head.title() if head.islower() else head,
                                ("bible-" if rel == BIBLE else "prep-") + ident(head), text, rel))
        else:
            sec = file_section(rel)
            group = rel.split("/")[-2] if sec == "drafts" else ""
            text = re.sub(r"^# .*$", "", body, count=1, flags=re.M)
            title = name.removeprefix("GM - ") if sec == "party" else name
            entries.append((sec, group, title, "p-" + ident(rel), text, rel))

    entries.sort(key=lambda e: e[5] != PREP)  # Prep Book cards first in each section
    anchors = {}
    for sec, group, title, a, _, rel in entries:
        if rel != BIBLE:
            anchors.setdefault(Path(rel).stem.lower(), a)

    link_re = re.compile(r"(!?)\[\[([^\]|#]*)(#[^\]|]*)?(?:\\?\|([^\]]+))?\]\]")

    def wikilink(m):
        if m.group(1):
            return ""
        name = m.group(2).split("/")[-1].strip()
        text = m.group(4) or name or (m.group(3) or "").lstrip("#")
        key = name.lower()
        if key in anchors:
            return f'<a href="#{anchors[key]}">{text}</a>'
        if key in published:
            return f'<a class="wiki" href="{SITE}{published[key]}" target="_blank">{text}</a>'
        return text

    def render(md, shift):
        md = link_re.sub(wikilink, fix_lists(md))
        md = re.sub(r"^> \[!(\w+)\][^\n]*", lambda m: f"> **{m.group(1).title()}**", md, flags=re.M)
        md = re.sub(r"^(#{1,4}) ", lambda m: "#" * min(6, len(m.group(1)) + shift) + " ", md, flags=re.M)
        return markdown.markdown(md, extensions=["tables", "sane_lists"])

    # Player Related: every line anywhere that names a party member
    party_re = re.compile(r"\b(" + "|".join(re.escape(n) for n in party) + r")\b")
    mentions = []
    for sec, group, title, a, text, rel in entries:
        if sec in ("players", "party"):
            continue
        for line in text.split("\n"):
            if party_re.search(line) and not line.lstrip().startswith("|"):
                item = re.sub(r"^\s*([-*]|\d+\.)\s+", "", line).strip()
                if item:
                    mentions.append(f"- {item} *(from [{title}](#{a}))*")
    if party and mentions:
        entries.append(("players", "", "Every mention of the party", "party-mentions",
                        "Collected automatically from every other GM page.\n\n" + "\n".join(mentions), ""))

    tabs, toc, main_html = [], [], []
    for key, label in SECTIONS:
        items = [e for e in entries if e[0] == key]
        if not items:
            continue
        tabs.append(f'<a href="#sec-{key}" data-sec="{key}">{label}</a>')
        toc_items, blocks, last_group = [], [], None
        for _, group, title, a, text, rel in items:
            if group and group != last_group:
                toc_items.append(f'<li class="grp">{htmllib.escape(group)}</li>')
                blocks.append(f'<h2 class="grp">{htmllib.escape(group)}</h2>')
                last_group = group
            toc_items.append(f'<li><a href="#{a}">{htmllib.escape(title)}</a></li>')
            src = f'<span class="src">{htmllib.escape(rel)}</span>' if rel else ""
            blocks.append(f'<details open class="doc" id="{a}"><summary><span class="t">{htmllib.escape(title)}</span>'
                          f'<a class="pin" href="#{a}" title="Link to this">#</a>{src}</summary>'
                          f'<div class="body">{render(text, 2)}</div></details>')
        toc.append(f'<details open><summary><a href="#sec-{key}">{label}</a> <span class="n">{len(items)}</span></summary>'
                   f'<ul>{"".join(toc_items)}</ul></details>')
        main_html.append(f'<section class="sec" id="sec-{key}" data-sec="{key}"><h1>{label}</h1>{"".join(blocks)}</section>')

    built = datetime.datetime.now().strftime("%d %b %Y, %H:%M")
    html = (f'<header><b>GM Notes</b><nav class="tabs">{"".join(tabs)}</nav>'
            f'<div class="tools"><input id="q" placeholder="Search  ( / )" autocomplete="off"><span id="hits"></span>'
            f'<button id="prev" title="Previous (Shift+Enter)">↑</button><button id="next" title="Next (Enter)">↓</button>'
            f'<button id="fold" title="Collapse or expand every page">Fold all</button><button id="out">Lock</button></div></header>'
            f'<aside id="toc"><p class="built">Built {built}</p>{"".join(toc)}</aside>'
            f'<main>{"".join(main_html)}</main><a id="top" href="#">↑ Top</a>')

    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITERATIONS).derive(password.encode())
    blob = AESGCM(key).encrypt(iv, html.encode(), None)
    payload = json.dumps({k: base64.b64encode(v).decode() for k, v in
                          {"salt": salt, "iv": iv, "data": blob}.items()})

    OUT.write_text(TEMPLATE.replace("__PAYLOAD__", payload).replace("__ITER__", str(ITERATIONS)),
                   encoding="utf-8")
    print(f"{len(docs)} files, {len(entries)} entries -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")


TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GM Notes</title>
<style>
:root{--bg:#161214;--panel:#1d1719;--line:#3a2a2d;--red:#8a3232;--gold:#d9a35c;--text:#e8dfd2;--dim:#a99c8e}
*{box-sizing:border-box}
html{scroll-padding-top:calc(var(--hh,60px) + 10px)}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 Georgia,serif}
#lock{max-width:340px;margin:20vh auto;text-align:center}
#lock input[type=password]{width:100%;padding:.6em;font-size:1em;background:#241c1f;color:var(--text);border:1px solid var(--red);border-radius:4px}
#lock button{margin-top:.8em;padding:.5em 1.4em;background:var(--red);color:#fff;border:0;border-radius:4px;font-size:1em;cursor:pointer}
#err{color:#e07070;min-height:1.4em}
#notes{display:none}
a{color:var(--gold)}
a.wiki::after{content:" ↗";font-size:.75em}
header{position:sticky;top:0;z-index:5;display:flex;flex-wrap:wrap;gap:.5em 1em;align-items:center;padding:.5em 1em;background:#120e10;border-bottom:2px solid var(--red)}
header b{color:var(--gold);letter-spacing:.1em}
.tabs{display:flex;flex-wrap:wrap;gap:.3em}
.tabs a{padding:.2em .7em;border-radius:3px;text-decoration:none;font-size:.9em;color:var(--text);background:#2a2023}
.tabs a.on{background:var(--red);color:#fff}
.tools{margin-left:auto;display:flex;gap:.3em;align-items:center}
.tools input{width:14em;padding:.3em .6em;background:#241c1f;color:var(--text);border:1px solid var(--line);border-radius:3px;font:inherit;font-size:.9em}
.tools button{background:#2a2023;color:var(--text);border:1px solid var(--line);border-radius:3px;padding:.25em .6em;cursor:pointer;font:inherit;font-size:.85em}
#hits{font-size:.8em;color:var(--dim);min-width:4.5em;text-align:right}
aside{position:fixed;top:var(--hh,60px);left:0;bottom:0;width:270px;overflow:auto;padding:.5em 1em 2em;background:var(--panel);border-right:1px solid var(--line);font-size:.85em}
aside ul{list-style:none;padding-left:.8em;margin:.2em 0 .6em}
aside li{margin:.15em 0}
aside li.grp{color:var(--dim);font-variant:small-caps;margin-top:.5em}
aside a{text-decoration:none}
aside a.on{color:#fff;font-weight:bold}
aside summary{cursor:pointer;font-weight:bold;margin-top:.5em}
aside .n{color:var(--dim);font-weight:normal;font-size:.85em}
.built{color:var(--dim);font-size:.85em;margin:.3em 0}
main{margin-left:290px;max-width:960px;padding:0 2em 40vh}
section.sec>h1{color:var(--gold);border-bottom:2px solid var(--red);margin-top:1.6em}
h2.grp{color:var(--dim);font-variant:small-caps;font-size:1.05em;margin:1.4em 0 .4em}
details.doc{border:1px solid var(--line);border-radius:5px;margin:.7em 0;background:#1a1517}
details.doc>summary{cursor:pointer;padding:.5em .9em;font-size:1.15em;list-style-position:inside}
details.doc>summary .t{font-weight:bold}
details.doc>summary .src{float:right;font-size:.65em;color:var(--dim);margin-top:.5em}
details.doc>summary .pin{margin-left:.5em;font-size:.8em;opacity:0;text-decoration:none}
details.doc>summary:hover .pin{opacity:1}
details.doc .body{padding:0 1.2em .6em;border-top:1px solid var(--line)}
table{border-collapse:collapse;margin:1em 0;display:block;overflow-x:auto}td,th{border:1px solid var(--line);padding:.3em .6em}
blockquote{border-left:3px solid var(--red);margin-left:0;padding-left:1em;color:#c9bcae}
mark{background:#8a6a1f;color:#fff}mark.cur{background:var(--gold);color:#000}
#top{position:fixed;right:1em;bottom:1em;padding:.3em .8em;background:var(--red);color:#fff;border-radius:3px;text-decoration:none;font-size:.85em}
@media(max-width:900px){aside{display:none}main{margin:0;padding:0 1em 40vh}.tools input{width:9em}}
</style></head><body>
<div id="lock"><h1>GM Notes</h1>
<form id="f"><input type="password" id="pw" placeholder="Password" autofocus>
<label><input type="checkbox" id="rem"> Remember on this device</label><br>
<button>Open</button></form><p id="err"></p></div>
<div id="notes"></div>
<script>
const P=__PAYLOAD__,b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),$=s=>document.querySelector(s);
async function open_(pw){
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b(P.salt),iterations:__ITER__,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);
  const html=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b(P.iv)},key,b(P.data)));
  $("#notes").innerHTML=html;$("#lock").style.display="none";$("#notes").style.display="block";
  setup();
}
function reveal(el){for(let d=el.closest("details");d;d=d.parentElement.closest("details"))d.open=true}
function jump(){if(!location.hash)return;const t=document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t){reveal(t);t.scrollIntoView()}}
function setup(){
  const hh=()=>document.documentElement.style.setProperty("--hh",$("header").offsetHeight+"px");hh();addEventListener("resize",hh);
  jump();addEventListener("hashchange",jump);
  // which section and page is on screen
  const tabs=[...document.querySelectorAll(".tabs a")],links=[...document.querySelectorAll("aside a")];
  const spy=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;
    const id=e.target.id,sec=e.target.closest("section").dataset.sec;
    tabs.forEach(a=>a.classList.toggle("on",a.dataset.sec===sec));
    links.forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+id));}),{rootMargin:"-60px 0px -70% 0px"});
  document.querySelectorAll("details.doc").forEach(d=>spy.observe(d));
  // fold or open every page
  $("#fold").onclick=()=>{const ds=[...document.querySelectorAll("details.doc")],open=ds.some(d=>d.open);
    ds.forEach(d=>d.open=!open);$("#fold").textContent=open?"Open all":"Fold all"};
  // search
  let marks=[],cur=-1,timer;
  const clear=()=>{marks.forEach(m=>m.replaceWith(m.textContent));document.querySelector("main").normalize();marks=[];cur=-1};
  const go=step=>{if(!marks.length)return;marks[cur]?.classList.remove("cur");cur=(cur+step+marks.length)%marks.length;
    const m=marks[cur];m.classList.add("cur");reveal(m);m.scrollIntoView({block:"center"});$("#hits").textContent=(cur+1)+" / "+marks.length};
  const find=()=>{clear();const q=$("#q").value.trim().toLowerCase();if(q.length<2){$("#hits").textContent="";return}
    const w=document.createTreeWalker(document.querySelector("main"),NodeFilter.SHOW_TEXT),nodes=[];
    while(w.nextNode())if(w.currentNode.nodeValue.toLowerCase().includes(q))nodes.push(w.currentNode);
    nodes.forEach(n=>{let t=n.nodeValue,i,frag=document.createDocumentFragment();
      while((i=t.toLowerCase().indexOf(q))>-1){frag.append(t.slice(0,i));const m=document.createElement("mark");m.textContent=t.slice(i,i+q.length);frag.append(m);marks.push(m);t=t.slice(i+q.length)}
      frag.append(t);n.replaceWith(frag)});
    $("#hits").textContent=marks.length?marks.length+" found":"none";if(marks.length)go(1)};
  $("#q").oninput=()=>{clearTimeout(timer);timer=setTimeout(find,250)};
  $("#q").onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();go(e.shiftKey?-1:1)}if(e.key==="Escape"){$("#q").value="";clear();$("#hits").textContent=""}};
  $("#prev").onclick=()=>go(-1);$("#next").onclick=()=>go(1);
  addEventListener("keydown",e=>{if(e.key==="/"&&document.activeElement!==$("#q")){e.preventDefault();$("#q").focus()}});
  $("#out").onclick=()=>{localStorage.removeItem("gmpw");location.reload()};
}
$("#f").onsubmit=async e=>{e.preventDefault();const pw=$("#pw").value;
  try{await open_(pw);if($("#rem").checked)localStorage.setItem("gmpw",pw)}
  catch{$("#err").textContent="Wrong password."}};
const saved=localStorage.getItem("gmpw");if(saved)open_(saved).catch(()=>localStorage.removeItem("gmpw"));
</script></body></html>
"""

if __name__ == "__main__":
    main()
