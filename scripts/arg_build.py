"""Build the hidden Bellflower ARG pages from Misc/ARG - Bellflower Safehouse.md.

Writes, into source/public (CI, after the Quartz build) or the folder given:
  bellflower-tiller.html          the Tiller's message, riddles and passcode box
  safehouse-<hash>.html           the secret page; <hash> comes from the passcode,
                                  so the message page never contains the answer
Pure standard library, so CI needs no extra installs.

  python3 scripts/arg_build.py [out_dir]
"""

import hashlib
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "source" / "content" / "Misc" / "ARG - Bellflower Safehouse.md"


def normalize(code):
    return re.sub(r"[^A-Z0-9]", "", code.upper())


def inline(text):
    text = html.escape(text, quote=False)
    text = re.sub(r"\[\[([^\]|]+?)(?:\|([^\]]+))?\]\]", lambda m: m.group(2) or m.group(1), text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    return text


def render(md):
    out = []
    for block in re.split(r"\n\s*\n", md.strip()):
        lines = block.strip().split("\n")
        if lines[0].startswith("### "):
            out.append(f"<h3>{inline(lines[0][4:])}</h3>")
        elif all(l.startswith(("- ", "* ")) for l in lines):
            out.append("<ul>" + "".join(f"<li>{inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(l.startswith(">") for l in lines):
            out.append("<blockquote>" + "<br>".join(inline(l.lstrip("> ")) for l in lines) + "</blockquote>")
        else:
            out.append("<p>" + "<br>".join(inline(l) for l in lines) + "</p>")
    return "\n".join(out)


def section(body, name):
    m = re.search(rf"^## {name}\s*\n(.*?)(?=^## |\Z)", body, re.S | re.M)
    if not m:
        sys.exit(f"missing '## {name}' section in {SRC.name}")
    return m.group(1)


STYLE = """
body{margin:0;min-height:100vh;color:#2a2233;font:17px/1.7 Georgia,'Times New Roman',serif;
 background-color:#0b1026;background-image:radial-gradient(1px 1px at 20% 30%,#fff8,transparent),radial-gradient(1px 1px at 70% 20%,#fff9,transparent),
 radial-gradient(1.5px 1.5px at 40% 80%,#fffa,transparent),radial-gradient(1px 1px at 85% 60%,#fff7,transparent),
 radial-gradient(1px 1px at 10% 70%,#fff8,transparent),radial-gradient(1.5px 1.5px at 55% 45%,#fff6,transparent);
 background-size:300px 300px,260px 260px,340px 340px,280px 280px,320px 320px,380px 380px}
.note{max-width:620px;margin:8vh auto;padding:2.2em 2.4em;background:#efe6d2;border-radius:3px;
 box-shadow:0 10px 40px #0009;transform:rotate(-.4deg)}
.flower{text-align:center;font-size:2.2em;color:#4a6fd1;line-height:1}
h1{font-size:1.1em;text-align:center;letter-spacing:.25em;text-transform:uppercase;color:#4a6fd1;margin:.3em 0 1.5em}
form{margin-top:2em;text-align:center;border-top:1px dashed #b9ab8c;padding-top:1.5em}
label{display:block;font-variant:small-caps;letter-spacing:.1em;margin-bottom:.6em}
input{font:inherit;padding:.4em .7em;width:60%;background:#fbf6ea;border:1px solid #9c8d6c;border-radius:3px;text-align:center;letter-spacing:.2em}
button{font:inherit;margin-left:.4em;padding:.4em 1.1em;background:#4a6fd1;color:#fff;border:0;border-radius:3px;cursor:pointer}
#msg{min-height:1.5em;margin-top:.8em;font-style:italic;color:#7a3030}
blockquote{border-left:3px solid #4a6fd1;margin-left:0;padding-left:1em}
.note{position:relative;z-index:1}
#sky{position:fixed;inset:0;pointer-events:none;overflow:hidden}
#sky svg{position:absolute;fill:#eef3ff;opacity:0;filter:drop-shadow(0 0 4px #bcd0ff) drop-shadow(0 0 10px #7f9cff);
 animation:life ease-in-out forwards}
@keyframes life{0%{opacity:0;transform:scale(.2) rotate(0deg)}45%,55%{opacity:1;transform:scale(1) rotate(8deg)}100%{opacity:0;transform:scale(.2) rotate(16deg)}}
@media(prefers-reduced-motion:reduce){#sky svg{animation-duration:0s!important;opacity:.7}}
"""


SKY = """<div id="sky"></div><script>
(()=>{const sky=document.getElementById("sky"),NS="http://www.w3.org/2000/svg";
function star(delay){const v=document.createElementNS(NS,"svg"),p=document.createElementNS(NS,"path"),sz=10+Math.random()*22;
 v.setAttribute("viewBox","0 0 24 24");p.setAttribute("d","M12 0C13 9 15 11 24 12C15 13 13 15 12 24C11 15 9 13 0 12C9 11 11 9 12 0Z");v.append(p);
 Object.assign(v.style,{width:sz+"px",height:sz+"px",left:Math.random()*100+"vw",top:Math.random()*100+"vh",
  animationDuration:(7+Math.random()*8)+"s",animationDelay:delay+"s"});
 v.addEventListener("animationend",()=>{v.remove();star(Math.random()*2)});sky.append(v)}
for(let i=0;i<30;i++)star(Math.random()*12)})();
</script>"""


def page(title, body):
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title><style>{STYLE}</style></head>
<body>{SKY}<div class="note"><div class="flower">❀</div>{body}</div></body></html>
"""


def main():
    out_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "source" / "public"
    text = SRC.read_text(encoding="utf-8")
    fm = re.match(r"---\n(.*?)\n---", text, re.S).group(1)
    code = normalize(re.search(r'^passcode:\s*"?([^"\n]+)"?', fm, re.M).group(1))
    digest = hashlib.sha256(code.encode()).hexdigest()[:16]

    message = render(section(text, "Message")) + """
<form id="f"><label for="c">Enter passcode to continue</label>
<input id="c" autocomplete="off" spellcheck="false"><button>Enter</button><div id="msg"></div></form>
<script>
document.getElementById("f").onsubmit=async e=>{e.preventDefault();
 const code=document.getElementById("c").value.toUpperCase().replace(/[^A-Z0-9]/g,"");
 const h=[...new Uint8Array(await crypto.subtle.digest("SHA-256",new TextEncoder().encode(code)))]
  .map(b=>b.toString(16).padStart(2,"0")).join("").slice(0,16);
 const url="safehouse-"+h+".html";
 const r=await fetch(url,{method:"HEAD"}).catch(()=>null);
 if(r&&r.ok)location.href=url;else document.getElementById("msg").textContent="The door stays shut.";};
</script>"""
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "bellflower-tiller.html").write_text(
        page("A Bellflower message", "<h1>Bellflower Network</h1>" + message), encoding="utf-8")
    (out_dir / f"safehouse-{digest}.html").write_text(
        page("Safehouse", "<h1>Safehouse</h1>" + render(section(text, "Safehouse"))), encoding="utf-8")
    print(f"ARG pages -> {out_dir}: bellflower-tiller.html, safehouse-{digest}.html")


if __name__ == "__main__":
    main()
