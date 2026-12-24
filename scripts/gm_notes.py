"""Build the password-locked GM Notes page.

Collects every GM-only page (source/content/private/*.md and every page with
`draft: true`), renders it to HTML, encrypts it with the password in
source/content/private/.gm-password, and writes
source/quartz/static/gm-notes.html (served at /static/gm-notes.html).

Run from the repo root:
  uv run --with cryptography --with markdown python3 scripts/gm_notes.py
"""

import base64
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


def split_frontmatter(text):
    if text.startswith("---\n"):
        end = text.find("\n---", 4)
        if end != -1:
            return text[4:end], text[end + 4 :]
    return "", text


def slug(rel):
    s = rel[:-3] if rel.endswith(".md") else rel
    s = s.replace("&", "-and-").replace(" ", "-")
    return re.sub(r"-+", "-", s)


def main():
    password = PASSWORD_FILE.read_text().strip()

    published, gm_pages = {}, []
    for path in sorted(CONTENT.rglob("*.md")):
        rel = path.relative_to(CONTENT).as_posix()
        if rel.startswith((".obsidian", "templates")):
            continue
        fm, body = split_frontmatter(path.read_text(encoding="utf-8"))
        is_private = rel.startswith("private/")
        is_draft = re.search(r"^draft:\s*true", fm, re.M) is not None
        if is_private or is_draft:
            gm_pages.append((rel, body))
        else:
            published.setdefault(path.stem.lower(), slug(rel))

    def anchor(rel):
        return "p-" + re.sub(r"[^a-z0-9]+", "-", rel.lower()).strip("-")

    gm_names = {Path(rel).stem.lower(): anchor(rel) for rel, _ in gm_pages}

    def wikilink(m):
        embed, target, label = m.group(1), m.group(2), m.group(3)
        name = target.split("#")[0].split("/")[-1].strip()
        text = label or target.split("#")[0].split("/")[-1]
        if embed:
            return ""
        key = name.lower()
        if key in gm_names:
            return f'<a href="#{gm_names[key]}">{text}</a>'
        if key in published:
            return f'<a href="{SITE}{published[key]}" target="_blank">{text}</a>'
        return text

    link_re = re.compile(r"(!?)\[\[([^\]|]+?)(?:\\?\|([^\]]+))?\]\]")

    def render(body):
        body = link_re.sub(lambda m: wikilink(m) if m.group(1) == "" else "", body)
        body = re.sub(r"^> \[!(\w+)\][^\n]*", r"> **\1**", body, flags=re.M)
        return markdown.markdown(body, extensions=["tables", "sane_lists"])

    order = lambda item: (0 if item[0].startswith("private/GM - World Bible") else
                          1 if item[0].startswith("private/") else
                          2 if item[0].startswith("Misc/") else 3, item[0])
    gm_pages.sort(key=order)

    toc, sections = [], []
    for rel, body in gm_pages:
        title = rel[:-3]
        a = anchor(rel)
        toc.append(f'<li><a href="#{a}">{title}</a></li>')
        sections.append(f'<section id="{a}"><h1 class="page">{title}</h1>{render(body)}</section>')
    html = f'<nav><h2>Contents</h2><ul>{"".join(toc)}</ul></nav><main>{"".join(sections)}</main>'

    salt, iv = os.urandom(16), os.urandom(12)
    key = PBKDF2HMAC(hashes.SHA256(), 32, salt, ITERATIONS).derive(password.encode())
    blob = AESGCM(key).encrypt(iv, html.encode(), None)
    payload = json.dumps({k: base64.b64encode(v).decode() for k, v in
                          {"salt": salt, "iv": iv, "data": blob}.items()})

    OUT.write_text(TEMPLATE.replace("__PAYLOAD__", payload).replace("__ITER__", str(ITERATIONS)),
                   encoding="utf-8")
    print(f"{len(gm_pages)} pages -> {OUT.relative_to(ROOT)} ({OUT.stat().st_size // 1024} KB)")


TEMPLATE = """<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>GM Notes</title>
<style>
body{margin:0;background:#161214;color:#e8dfd2;font:16px/1.6 Georgia,serif}
#lock{max-width:340px;margin:20vh auto;text-align:center}
#lock input[type=password]{width:100%;padding:.6em;font-size:1em;background:#241c1f;color:#e8dfd2;border:1px solid #6b2a2a;border-radius:4px;box-sizing:border-box}
#lock button{margin-top:.8em;padding:.5em 1.4em;background:#6b2a2a;color:#fff;border:0;border-radius:4px;font-size:1em;cursor:pointer}
#err{color:#e07070;min-height:1.4em}
#notes{display:none}
nav{position:fixed;top:0;left:0;bottom:0;width:260px;overflow:auto;padding:1em;background:#1d1719;border-right:1px solid #3a2a2d;font-size:.85em;box-sizing:border-box}
nav ul{padding-left:1em}
main{margin-left:280px;max-width:900px;padding:1em 2em}
a{color:#d9a35c}
h1.page{border-bottom:2px solid #6b2a2a;margin-top:2.5em}
table{border-collapse:collapse;margin:1em 0}td,th{border:1px solid #3a2a2d;padding:.3em .6em}
blockquote{border-left:3px solid #6b2a2a;margin-left:0;padding-left:1em;color:#c9bcae}
#out{position:fixed;top:.5em;right:1em}
@media(max-width:800px){nav{position:static;width:auto;border:0}main{margin:0}}
</style></head><body>
<div id="lock"><h1>GM Notes</h1>
<form id="f"><input type="password" id="pw" placeholder="Password" autofocus>
<label><input type="checkbox" id="rem"> Remember on this device</label><br>
<button>Open</button></form><p id="err"></p></div>
<div id="notes"><button id="out">Lock</button><div id="body"></div></div>
<script>
const P=__PAYLOAD__,b=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function open_(pw){
  const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(pw),"PBKDF2",false,["deriveKey"]);
  const key=await crypto.subtle.deriveKey({name:"PBKDF2",salt:b(P.salt),iterations:__ITER__,hash:"SHA-256"},k,{name:"AES-GCM",length:256},false,["decrypt"]);
  const html=new TextDecoder().decode(await crypto.subtle.decrypt({name:"AES-GCM",iv:b(P.iv)},key,b(P.data)));
  document.getElementById("body").innerHTML=html;
  document.getElementById("lock").style.display="none";
  document.getElementById("notes").style.display="block";
  if(location.hash)document.querySelector(location.hash)?.scrollIntoView();
}
document.getElementById("f").onsubmit=async e=>{e.preventDefault();const pw=document.getElementById("pw").value;
  try{await open_(pw);if(document.getElementById("rem").checked)localStorage.setItem("gmpw",pw)}
  catch{document.getElementById("err").textContent="Wrong password."}};
document.getElementById("out").onclick=()=>{localStorage.removeItem("gmpw");location.reload()};
const saved=localStorage.getItem("gmpw");if(saved)open_(saved).catch(()=>localStorage.removeItem("gmpw"));
</script></body></html>
"""

if __name__ == "__main__":
    main()
