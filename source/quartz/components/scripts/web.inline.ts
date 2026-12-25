// The Web: an explorable graph of the whole wiki, with filters.
// Mounted on any page that has a [data-thl-web] element.
import {
  SimulationNodeDatum,
  SimulationLinkDatum,
  Simulation,
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCollide,
  forceX,
  forceY,
  select,
  zoom,
  zoomIdentity,
  drag,
  ZoomTransform,
} from "d3"
import { FullSlug, simplifySlug } from "../../util/path"

type Kind = "page" | "tag"
interface WNode extends SimulationNodeDatum {
  id: string
  title: string
  kind: Kind
  folder: string
  sub: string
  path: string
  tags: string[]
  desc: string
  hub: boolean
  href: string
  deg: number
}
interface WLink extends SimulationLinkDatum<WNode> {
  source: WNode
  target: WNode
}

const PALETTE = [
  "#e0a64e", "#c0472f", "#3d7ca8", "#7a9a3d", "#9c5fb8", "#2f9c8c", "#d46a9f",
  "#b5873a", "#5d6bd1", "#4fa36b", "#c96b3c", "#7f8fa6", "#a83f6a", "#8fae2f",
]
const EXCLUDE = /^(Misc\/|tags\/|templates\/|404)/
const pretty = (s: string) => s.replace(/^\d+-/, "").replace(/-/g, " ")
const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

document.addEventListener("nav", async () => {
  const host = document.querySelector<HTMLElement>("[data-thl-web]")
  if (!host) return
  const depth = (document.body.dataset.slug ?? "").split("/").length - 1
  const root = depth > 0 ? "../".repeat(depth) : "./"

  // ---------- data ----------
  const raw = (await fetchData) as Record<
    string,
    { title: string; links: string[]; tags: string[]; description?: string }
  >
  const pages = new Map<string, WNode>()
  const outLinks = new Map<string, string[]>()
  for (const [full, d] of Object.entries(raw)) {
    if (EXCLUDE.test(full)) continue
    const id = simplifySlug(full as FullSlug) as string
    const parts = id.split("/").filter(Boolean)
    const hub = id === "/" || id.endsWith("/")
    const folder = id === "/" ? "Home" : parts.length > 1 || hub ? parts[0] : "Home"
    const sub = parts.length > 2 || (hub && parts.length > 1) ? parts.slice(0, 2).join("/") : folder
    pages.set(id, {
      id,
      title: d.title,
      kind: "page",
      folder,
      sub,
      path: id === "/" ? "00-Home" : (hub ? parts : parts.slice(0, -1)).join("/") || "00-Home",
      tags: (d.tags ?? []).filter((t) => t),
      desc: d.description ?? "",
      hub,
      href: root + (id === "/" ? "" : id),
      deg: 0,
    })
    outLinks.set(id, d.links ?? [])
  }
  const tagNodes = new Map<string, WNode>()
  const tagCount = new Map<string, number>()
  for (const p of pages.values())
    for (const t of p.tags) {
      tagCount.set(t, (tagCount.get(t) ?? 0) + 1)
      if (!tagNodes.has(t))
        tagNodes.set(t, {
          id: "tag:" + t, title: "#" + t, kind: "tag", folder: "Tags", sub: "Tags", path: "Tags", tags: [t],
          desc: "", hub: false, href: root + "tags/" + t, deg: 0,
        })
    }
  // Folder tree: every folder and subfolder, with how many pages sit at or under it.
  const pathCount = new Map<string, number>()
  for (const p of pages.values()) {
    const segs = p.path.split("/")
    for (let i = 1; i <= segs.length; i++) {
      const k = segs.slice(0, i).join("/")
      pathCount.set(k, (pathCount.get(k) ?? 0) + 1)
    }
  }
  const paths = [...pathCount.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const under = (k: string) => paths.filter((q) => q === k || q.startsWith(k + "/"))
  const folders = paths.filter((k) => !k.includes("/"))
  const TAG_GROUPS: [string, string][] = [["type/", "Kind"], ["region/", "Region"], ["faction/", "Faction type"], ["status/", "Status"], ["", "Topic"]]
  const groupOf = (t: string) => TAG_GROUPS.find(([pre]) => !pre || t.startsWith(pre))!
  // Origin is its own filter, not a tag chip: every page is Pathfinder, Mixed, Campaign or untagged.
  const ORIGINS: [string, string][] = [["canon/pathfinder", "Pathfinder"], ["canon/mixed", "Mixed"], ["canon/campaign", "Campaign"], ["", "No origin tag"]]
  const originOf = (p: { tags: string[] }) => p.tags.find((t) => t.startsWith("canon/")) ?? ""
  const originCount = new Map<string, number>()
  for (const p of pages.values()) if (!p.hub) originCount.set(originOf(p), (originCount.get(originOf(p)) ?? 0) + 1)
  const tags = [...tagCount.keys()].filter((t) => !t.startsWith("canon/")).sort((a, b) => tagCount.get(b)! - tagCount.get(a)! || a.localeCompare(b))

  // ---------- state ----------
  const st = {
    folders: new Set(paths),
    tags: new Set<string>(),
    origins: new Set(ORIGINS.map(([k]) => k)),
    search: "",
    colorBy: "sub" as "folder" | "sub" | "tag" | "origin",
    showTags: false,
    hideOrphans: false,
    hubs: false,
    labels: "auto" as "auto" | "always" | "never",
    focus: null as string | null,
    focusDepth: 1,
    selected: null as string | null,
    distance: 60,
    repel: 120,
  }

  // ---------- layout ----------
  host.innerHTML = `
  <div class="thl-web-ui">
    <aside class="thl-web-panel">
      <input class="thl-web-search" type="search" placeholder="Find a page…" aria-label="Find a page"/>
      <div class="thl-web-stats"></div>
      <details open><summary>Color by</summary>
        <div class="thl-web-seg" data-k="colorBy">
          <button data-v="folder">Folder</button><button data-v="sub">Subfolder</button><button data-v="tag">Kind</button><button data-v="origin">Origin</button>
        </div></details>
      <details open><summary>Folders</summary>
        <div class="thl-web-row"><button class="thl-web-mini" data-all="folders">All</button><button class="thl-web-mini" data-none="folders">None</button></div>
        <div class="thl-web-list" data-list="folders"></div></details>
      <details open><summary>Origin</summary>
        <p class="thl-web-hint">Pathfinder: Paizo canon. Mixed: canon with campaign changes. Campaign: made for this table.</p>
        <div class="thl-web-list" data-list="origins"></div></details>
      <details><summary>Tags</summary>
        <p class="thl-web-hint">Pick tags to show only pages with any of them.</p>
        <div class="thl-web-chips" data-list="tags"></div></details>
      <details open><summary>Show</summary>
        <label><input type="checkbox" data-k="showTags"/> Tags as nodes</label>
        <label><input type="checkbox" data-k="hubs"/> Folder index pages</label>
        <label><input type="checkbox" data-k="hideOrphans"/> Hide unlinked pages</label>
        <div class="thl-web-seg" data-k="labels"><button data-v="auto">Labels: auto</button><button data-v="always">all</button><button data-v="never">none</button></div>
      </details>
      <details><summary>Forces</summary>
        <label>Link length <input type="range" min="20" max="200" data-k="distance"/></label>
        <label>Spread <input type="range" min="20" max="400" data-k="repel"/></label>
      </details>
      <button class="thl-btn thl-web-reset">Reset view</button>
    </aside>
    <div class="thl-web-stage">
      <svg class="thl-web-svg"><g class="vp"><g class="links"></g><g class="nodes"></g><g class="labels"></g></g></svg>
      <div class="thl-web-focusbar" hidden></div>
      <div class="thl-web-info" hidden></div>
      <p class="thl-web-help">Drag to pan · scroll to zoom · click a node for details · double-click to open</p>
    </div>
  </div>`
  const $ = <T extends Element = HTMLElement>(q: string) => host.querySelector<T>(q)!
  const svgEl = $<SVGSVGElement>(".thl-web-svg")
  const svg = select(svgEl)
  const vp = svg.select<SVGGElement>("g.vp")
  const gL = vp.select<SVGGElement>("g.links")
  const gN = vp.select<SVGGElement>("g.nodes")
  const gT = vp.select<SVGGElement>("g.labels")
  const info = $(".thl-web-info")
  const focusbar = $(".thl-web-focusbar")
  const stats = $(".thl-web-stats")

  // colors
  const colorMap = new Map<string, string>()
  const colorOf = (n: WNode) => {
    if (n.kind === "tag") return "#f3e6cb"
    const key = st.colorBy === "folder" ? n.folder : st.colorBy === "sub" ? n.sub : st.colorBy === "origin" ? originOf(n) || "(none)" : n.tags.find((t) => t.startsWith("type/")) ?? "(none)"
    const k = st.colorBy + ":" + key
    if (!colorMap.has(k)) {
      const used = [...colorMap.keys()].filter((x) => x.startsWith(st.colorBy + ":")).length
      colorMap.set(k, PALETTE[used % PALETTE.length])
    }
    return colorMap.get(k)!
  }
  folders.forEach((f) => colorOf({ kind: "page", folder: f } as WNode))

  // folder list + tag chips
  const folderList = $('[data-list="folders"]')
  const treeHtml = (parent: string | null): string =>
    paths
      .filter((k) => (parent === null ? !k.includes("/") : k.startsWith(parent + "/") && !k.slice(parent.length + 1).includes("/")))
      .map((k) => {
        const kids = treeHtml(k)
        const name = pretty(k.split("/").pop()!)
        const dot = k.split("/").length <= 2 ? `<i data-dot="${esc(k)}"></i>` : ""
        return `<div class="thl-web-fnode${kids ? " has-kids" : ""}" data-path="${esc(k)}"><label>${kids ? `<button type="button" class="thl-web-caret" aria-label="Hide subfolders">▾</button>` : `<b class="thl-web-caret"></b>`}<input type="checkbox" checked data-folder="${esc(k)}"/>${dot}${esc(name)}<span>${pathCount.get(k)}</span></label>${kids ? `<div class="thl-web-fkids">${kids}</div>` : ""}</div>`
      })
      .join("")
  folderList.innerHTML = treeHtml(null)
  // The dots beside folders show the colors in use: top folders when coloring by folder, subfolders when by subfolder.
  const paintDots = () =>
    folderList.querySelectorAll<HTMLElement>("i[data-dot]").forEach((i) => {
      const k = i.dataset.dot!
      const top = !k.includes("/")
      const hasSubs = paths.some((q) => q.startsWith(k + "/"))
      const show = st.colorBy === "folder" ? top : st.colorBy === "sub" ? !top || !hasSubs : false
      i.style.visibility = show ? "visible" : "hidden"
      if (show) i.style.background = colorOf({ kind: "page", folder: k, sub: k, tags: [] } as unknown as WNode)
    })
  paintDots()
  const tagList = $('[data-list="tags"]')
  tagList.innerHTML = tags.length
    ? TAG_GROUPS.map(([, label]) => {
        const ts = tags.filter((t) => groupOf(t)[1] === label)
        return ts.length
          ? `<p class="thl-web-tgroup">${label}</p><div class="thl-web-chips">${ts.map((t) => `<button data-tag="${esc(t)}">${esc(t.includes("/") ? t.split("/").pop()!.replace(/-/g, " ") : "#" + t)} <span>${tagCount.get(t)}</span></button>`).join("")}</div>`
          : ""
      }).join("")
    : `<p class="thl-web-hint">No tags yet.</p>`

  const originList = $('[data-list="origins"]')
  const paintOrigins = () =>
    originList.querySelectorAll<HTMLElement>("i[data-odot]").forEach((i) => {
      i.style.visibility = st.colorBy === "origin" ? "visible" : "hidden"
      i.style.background = colorOf({ kind: "page", tags: i.dataset.odot ? [i.dataset.odot] : [] } as unknown as WNode)
    })
  originList.innerHTML = ORIGINS.filter(([k]) => originCount.get(k)).map(([k, label]) =>
    `<label><b class="thl-web-caret"></b><input type="checkbox" checked data-origin="${esc(k)}"/><i data-odot="${esc(k)}"></i>${esc(label)}<span>${originCount.get(k)}</span></label>`).join("")
  paintOrigins()

  // ---------- graph build ----------
  let nodes: WNode[] = []
  let links: WLink[] = []
  const adj = new Map<string, Set<string>>()
  let sim: Simulation<WNode, WLink> | null = null
  let transform: ZoomTransform = zoomIdentity

  function compute() {
    let vis = [...pages.values()].filter(
      (p) => st.folders.has(p.path) && (st.hubs || !p.hub) && st.origins.has(originOf(p)) && (st.tags.size === 0 || p.tags.some((t) => st.tags.has(t))),
    )
    const ids = new Set(vis.map((p) => p.id))
    let ls: [string, string][] = []
    const seen = new Set<string>()
    for (const p of vis)
      for (const t of outLinks.get(p.id) ?? []) {
        if (!ids.has(t) || t === p.id) continue
        const k = p.id < t ? p.id + "|" + t : t + "|" + p.id
        if (seen.has(k)) continue
        seen.add(k)
        ls.push([p.id, t])
      }
    let tn: WNode[] = []
    if (st.showTags) {
      const used = new Set<string>()
      for (const p of vis) for (const t of p.tags) if (st.tags.size === 0 || st.tags.has(t)) { used.add(t); ls.push([p.id, "tag:" + t]) }
      tn = [...used].map((t) => tagNodes.get(t)!)
    }
    let all = [...vis, ...tn]
    adj.clear()
    all.forEach((n) => adj.set(n.id, new Set()))
    for (const [a, b] of ls) { adj.get(a)!.add(b); adj.get(b)!.add(a) }
    if (st.focus && adj.has(st.focus)) {
      const keep = new Set([st.focus])
      let frontier = [st.focus]
      for (let d = 0; d < st.focusDepth; d++) {
        const next: string[] = []
        for (const id of frontier) for (const m of adj.get(id)!) if (!keep.has(m)) { keep.add(m); next.push(m) }
        frontier = next
      }
      all = all.filter((n) => keep.has(n.id))
      ls = ls.filter(([a, b]) => keep.has(a) && keep.has(b))
    }
    if (st.hideOrphans) {
      const linked = new Set(ls.flat())
      all = all.filter((n) => linked.has(n.id) || n.id === st.focus)
    }
    const byId = new Map(all.map((n) => [n.id, n]))
    all.forEach((n) => (n.deg = 0))
    links = ls
      .filter(([a, b]) => byId.has(a) && byId.has(b))
      .map(([a, b]) => {
        byId.get(a)!.deg++
        byId.get(b)!.deg++
        return { source: byId.get(a)!, target: byId.get(b)! }
      })
    adj.clear()
    all.forEach((n) => adj.set(n.id, new Set()))
    links.forEach((l) => { adj.get(l.source.id)!.add(l.target.id); adj.get(l.target.id)!.add(l.source.id) })
    nodes = all
  }

  const radius = (n: WNode) => (n.kind === "tag" ? 5 : 3.5 + Math.sqrt(n.deg) * 1.7)

  function render() {
    compute()
    const w = svgEl.clientWidth || 900
    const h = svgEl.clientHeight || 640
    for (const n of nodes) if (n.x === undefined) { n.x = w / 2 + (Math.random() - 0.5) * 200; n.y = h / 2 + (Math.random() - 0.5) * 200 }

    gL.selectAll<SVGLineElement, WLink>("line")
      .data(links, (d) => d.source.id + "|" + d.target.id)
      .join("line")
      .attr("class", (d) => (d.target.kind === "tag" ? "tl" : ""))

    gN.selectAll<SVGCircleElement, WNode>("circle")
      .data(nodes, (d) => d.id)
      .join((e) =>
        e.append("circle")
          .on("mouseenter", (_, d) => hover(d))
          .on("mouseleave", () => hover(null))
          .on("click", (ev, d) => { ev.stopPropagation(); select_(d.id) })
          .on("dblclick", (ev, d) => { ev.stopPropagation(); open(d) })
          .call(
            drag<SVGCircleElement, WNode>()
              .on("start", (ev, d) => { if (!ev.active) sim?.alphaTarget(0.25).restart(); d.fx = d.x; d.fy = d.y })
              .on("drag", (ev, d) => { d.fx = ev.x; d.fy = ev.y })
              .on("end", (ev, d) => { if (!ev.active) sim?.alphaTarget(0); d.fx = null; d.fy = null }),
          ),
      )
      .attr("r", radius)
      .attr("class", (d) => d.kind)
      .attr("fill", colorOf)

    gT.selectAll<SVGTextElement, WNode>("text")
      .data(nodes, (d) => d.id)
      .join("text")
      .text((d) => d.title)
      .attr("dy", (d) => -radius(d) - 4)

    sim?.stop()
    sim = forceSimulation<WNode, WLink>(nodes)
      .force("link", forceLink<WNode, WLink>(links).id((d) => d.id).distance(st.distance).strength(0.35))
      .force("charge", forceManyBody().strength(-st.repel))
      .force("collide", forceCollide<WNode>().radius((d) => radius(d) + 3))
      .force("x", forceX(w / 2).strength(0.04))
      .force("y", forceY(h / 2).strength(0.06))
      .alpha(0.9)
      .on("tick", tick)
    paint()
  }

  function tick() {
    gL.selectAll<SVGLineElement, WLink>("line")
      .attr("x1", (d) => d.source.x!).attr("y1", (d) => d.source.y!)
      .attr("x2", (d) => d.target.x!).attr("y2", (d) => d.target.y!)
    gN.selectAll<SVGCircleElement, WNode>("circle").attr("cx", (d) => d.x!).attr("cy", (d) => d.y!)
    gT.selectAll<SVGTextElement, WNode>("text").attr("x", (d) => d.x!).attr("y", (d) => d.y!)
  }

  // highlight: search, hover, selection, labels
  let hovered: string | null = null
  function hover(n: WNode | null) {
    hovered = n?.id ?? null
    paint()
  }
  function paint() {
    const q = st.search.trim().toLowerCase()
    const match = (n: WNode) => !q || n.title.toLowerCase().includes(q)
    const lit = hovered ?? st.selected
    const near = lit ? adj.get(lit) ?? new Set<string>() : null
    const on = (n: WNode) => (near ? n.id === lit || near.has(n.id) : true) && match(n)
    gN.selectAll<SVGCircleElement, WNode>("circle")
      .classed("dim", (d) => !on(d))
      .classed("sel", (d) => d.id === st.selected)
      .classed("hit", (d) => !!q && match(d))
    gL.selectAll<SVGLineElement, WLink>("line")
      .classed("dim", (d) => (lit ? d.source.id !== lit && d.target.id !== lit : !!q))
      .classed("lit", (d) => !!lit && (d.source.id === lit || d.target.id === lit))
    const k = transform.k
    gT.selectAll<SVGTextElement, WNode>("text")
      .attr("font-size", 12 / Math.max(k, 0.6))
      .classed("show", (d) => {
        if (st.labels === "never") return d.id === lit
        if (st.labels === "always") return on(d)
        if (lit) return d.id === lit || !!near?.has(d.id)
        if (q) return match(d)
        return d.deg >= 12 / k || k > 1.8 || d.kind === "tag"
      })
    const shown = nodes.filter((n) => n.kind === "page").length
    stats.textContent = `${shown} pages · ${links.length} links` + (q ? ` · ${nodes.filter(match).length} match` : "")
  }

  function select_(id: string | null) {
    st.selected = id
    const n = nodes.find((x) => x.id === id)
    if (!n) { info.hidden = true; paint(); return }
    const nb = [...(adj.get(n.id) ?? [])].map((i) => nodes.find((x) => x.id === i)!).filter(Boolean)
      .sort((a, b) => b.deg - a.deg)
    info.hidden = false
    info.innerHTML = `
      <button class="thl-web-x" aria-label="Close">×</button>
      <div class="thl-web-kicker"><i style="background:${colorOf(n)}"></i>${n.kind === "tag" ? "Tag" : esc(pretty(n.sub.split("/").pop()!))}</div>
      <h3>${esc(n.title)}</h3>
      ${n.desc ? `<p>${esc(n.desc)}</p>` : ""}
      ${n.tags.length && n.kind === "page" ? `<p class="thl-web-tags">${n.tags.map((t) => "#" + esc(t)).join(" ")}</p>` : ""}
      <div class="thl-web-actions">
        <a class="thl-btn" href="${n.href}">Open page</a>
        <button class="thl-btn" data-focus>${st.focus === n.id ? "Show everything" : "Focus here"}</button>
      </div>
      <div class="thl-web-nb"><b>${nb.length} connection${nb.length === 1 ? "" : "s"}</b>
      ${nb.slice(0, 40).map((m) => `<button data-id="${esc(m.id)}"><i style="background:${colorOf(m)}"></i>${esc(m.title)}</button>`).join("")}</div>`
    info.querySelector(".thl-web-x")!.addEventListener("click", () => select_(null))
    info.querySelector("[data-focus]")!.addEventListener("click", () => {
      st.focus = st.focus === n.id ? null : n.id
      updateFocusbar(); render(); select_(n.id)
    })
    info.querySelectorAll<HTMLElement>("[data-id]").forEach((b) => b.addEventListener("click", () => { select_(b.dataset.id!); centerOn(b.dataset.id!) }))
    paint()
  }

  function updateFocusbar() {
    const n = st.focus ? pages.get(st.focus) ?? tagNodes.get(st.focus.replace(/^tag:/, "")) : null
    focusbar.hidden = !n
    if (!n) return
    focusbar.innerHTML = `Focused on <b>${esc(n.title)}</b> · depth
      ${[1, 2, 3].map((d) => `<button data-d="${d}" class="${st.focusDepth === d ? "on" : ""}">${d}</button>`).join("")}
      <button data-clear>Show everything</button>`
    focusbar.querySelectorAll<HTMLElement>("[data-d]").forEach((b) => b.addEventListener("click", () => { st.focusDepth = +b.dataset.d!; updateFocusbar(); render() }))
    focusbar.querySelector("[data-clear]")!.addEventListener("click", () => { st.focus = null; updateFocusbar(); render(); select_(st.selected) })
  }

  function open(n: WNode) {
    const url = new URL(n.href, location.href)
    if (window.spaNavigate) window.spaNavigate(url)
    else location.href = url.toString()
  }

  // zoom
  const zb = zoom<SVGSVGElement, unknown>().scaleExtent([0.15, 6]).on("zoom", (ev) => {
    transform = ev.transform
    vp.attr("transform", transform.toString())
    paint()
  })
  svg.call(zb).on("dblclick.zoom", null)
  svg.on("click", () => select_(null))
  function centerOn(id: string) {
    const n = nodes.find((x) => x.id === id)
    if (!n) return
    const w = svgEl.clientWidth, h = svgEl.clientHeight
    const k = Math.max(transform.k, 1.4)
    svg.transition().duration(500).call(zb.transform, zoomIdentity.translate(w / 2 - n.x! * k, h / 2 - n.y! * k).scale(k))
  }

  // ---------- controls ----------
  const searchEl = $<HTMLInputElement>(".thl-web-search")
  searchEl.addEventListener("input", () => { st.search = searchEl.value; paint() })
  searchEl.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return
    const q = st.search.trim().toLowerCase()
    const hit = nodes.filter((n) => n.title.toLowerCase().includes(q)).sort((a, b) => b.deg - a.deg)[0]
    if (hit) { select_(hit.id); centerOn(hit.id) }
  })
  host.querySelectorAll<HTMLElement>(".thl-web-seg").forEach((seg) => {
    const k = seg.dataset.k as "colorBy" | "labels"
    const sync = () => seg.querySelectorAll<HTMLElement>("button").forEach((b) => b.classList.toggle("on", b.dataset.v === st[k]))
    seg.querySelectorAll<HTMLElement>("button").forEach((b) =>
      b.addEventListener("click", () => {
        ;(st as any)[k] = b.dataset.v
        sync()
        if (k === "colorBy") { gN.selectAll<SVGCircleElement, WNode>("circle").attr("fill", colorOf); paintDots(); paintOrigins(); if (st.selected) select_(st.selected) }
        paint()
      }),
    )
    sync()
  })
  host.querySelectorAll<HTMLInputElement>('input[type="checkbox"][data-k]').forEach((cb) => {
    const k = cb.dataset.k as "showTags" | "hubs" | "hideOrphans"
    cb.checked = st[k]
    cb.addEventListener("change", () => { st[k] = cb.checked; render() })
  })
  host.querySelectorAll<HTMLInputElement>('input[type="range"][data-k]').forEach((r) => {
    const k = r.dataset.k as "distance" | "repel"
    r.value = String(st[k])
    r.addEventListener("input", () => {
      st[k] = +r.value
      ;(sim?.force("link") as any)?.distance(st.distance)
      ;(sim?.force("charge") as any)?.strength(-st.repel)
      sim?.alpha(0.6).restart()
    })
  })
  // A folder's box is ticked when it and all its subfolders are shown, half-ticked when some are.
  const syncBoxes = () =>
    folderList.querySelectorAll<HTMLInputElement>("input[data-folder]").forEach((cb) => {
      const ks = under(cb.dataset.folder!)
      const on = ks.filter((k) => st.folders.has(k)).length
      cb.checked = on === ks.length
      cb.indeterminate = on > 0 && on < ks.length
    })
  folderList.addEventListener("click", (e) => {
    const caret = (e.target as HTMLElement).closest<HTMLButtonElement>("button.thl-web-caret")
    if (!caret) return
    e.preventDefault()
    const box = caret.closest(".thl-web-fnode")!.querySelector<HTMLElement>(":scope > .thl-web-fkids")!
    box.hidden = !box.hidden
    caret.textContent = box.hidden ? "▸" : "▾"
  })
  folderList.querySelectorAll<HTMLInputElement>("input[data-folder]").forEach((cb) =>
    cb.addEventListener("change", () => {
      const ks = under(cb.dataset.folder!)
      const turnOn = !ks.every((k) => st.folders.has(k))
      ks.forEach((k) => (turnOn ? st.folders.add(k) : st.folders.delete(k)))
      syncBoxes()
      render()
    }),
  )
  const setAllFolders = (on: boolean) => {
    st.folders = new Set(on ? paths : [])
    syncBoxes()
    render()
  }
  $('[data-all="folders"]').addEventListener("click", () => setAllFolders(true))
  $('[data-none="folders"]').addEventListener("click", () => setAllFolders(false))
  tagList.querySelectorAll<HTMLElement>("[data-tag]").forEach((b) =>
    b.addEventListener("click", () => {
      const t = b.dataset.tag!
      st.tags.has(t) ? st.tags.delete(t) : st.tags.add(t)
      b.classList.toggle("on", st.tags.has(t))
      render()
    }),
  )
  originList.querySelectorAll<HTMLInputElement>("input[data-origin]").forEach((cb) =>
    cb.addEventListener("change", () => {
      cb.checked ? st.origins.add(cb.dataset.origin!) : st.origins.delete(cb.dataset.origin!)
      render()
    }),
  )
  $(".thl-web-reset").addEventListener("click", () => {
    st.focus = null
    updateFocusbar()
    select_(null)
    svg.transition().duration(500).call(zb.transform, zoomIdentity)
    render()
  })

  render()
  window.addCleanup(() => sim?.stop())
})
