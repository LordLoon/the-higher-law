document.addEventListener("nav", () => {
  const carousel = document.querySelector<HTMLElement>(".thl-carousel")
  if (!carousel) return

  const slides = Array.from(carousel.querySelectorAll<HTMLElement>(".thl-slide"))
  const dots = Array.from(carousel.querySelectorAll<HTMLElement>(".thl-dot"))
  const prev = carousel.querySelector<HTMLButtonElement>(".thl-prev")
  const next = carousel.querySelector<HTMLButtonElement>(".thl-next")
  const interval = Number(carousel.dataset.interval) || 10000
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  let current = 0
  let timer: number | undefined

  if (slides.length < 2) {
    carousel.classList.add("single")
    return
  }

  const show = (i: number) => {
    current = (i + slides.length) % slides.length
    slides.forEach((s, j) => {
      s.classList.toggle("active", j === current)
      s.setAttribute("aria-hidden", String(j !== current))
    })
    dots.forEach((d, j) => d.classList.toggle("active", j === current))
  }

  const stop = () => window.clearInterval(timer)
  const start = () => {
    stop()
    if (!reduceMotion) timer = window.setInterval(() => show(current + 1), interval)
  }
  // a manual click restarts the countdown so the chosen quote gets its full time
  const go = (i: number) => {
    show(i)
    start()
  }

  const onPrev = () => go(current - 1)
  const onNext = () => go(current + 1)
  const onDot = (e: Event) => go(Number((e.currentTarget as HTMLElement).dataset.index))
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") onPrev()
    if (e.key === "ArrowRight") onNext()
  }

  prev?.addEventListener("click", onPrev)
  next?.addEventListener("click", onNext)
  dots.forEach((d) => d.addEventListener("click", onDot))
  carousel.addEventListener("mouseenter", stop)
  carousel.addEventListener("mouseleave", start)
  carousel.addEventListener("keydown", onKey)
  start()

  window.addCleanup(() => {
    stop()
    prev?.removeEventListener("click", onPrev)
    next?.removeEventListener("click", onNext)
    dots.forEach((d) => d.removeEventListener("click", onDot))
    carousel.removeEventListener("mouseenter", stop)
    carousel.removeEventListener("mouseleave", start)
    carousel.removeEventListener("keydown", onKey)
  })
})

// Random lore: any .thl-random button opens a random published page.
document.addEventListener("nav", () => {
  const buttons = Array.from(document.querySelectorAll<HTMLElement>(".thl-random"))
  if (buttons.length === 0) return

  const skip = (slug: string) =>
    slug === "index" ||
    slug.endsWith("/index") ||
    slug.startsWith("tags/") ||
    slug.startsWith("Misc/") ||
    slug.startsWith("templates/")

  async function go() {
    const data: Record<string, unknown> = await fetchData
    const here = document.body.dataset.slug ?? ""
    const pool = Object.keys(data).filter((s) => !skip(s) && s !== here)
    if (pool.length === 0) return
    const target = pool[Math.floor(Math.random() * pool.length)]
    const depth = here.split("/").length - 1
    const root = depth > 0 ? "../".repeat(depth) : "./"
    const url = new URL(root + target, window.location.href)
    const nav = (window as unknown as { spaNavigate?: (u: URL) => void }).spaNavigate
    if (nav) nav(url)
    else window.location.href = url.toString()
  }

  buttons.forEach((b) => b.addEventListener("click", go))
  window.addCleanup(() => buttons.forEach((b) => b.removeEventListener("click", go)))
})

// Hero atmosphere: the opening veil, drifting embers, and the painting fading on scroll.
document.addEventListener("nav", () => {
  const hero = document.querySelector<HTMLElement>(".thl-hero")
  if (!hero) return
  const art = hero.querySelector<HTMLElement>(".thl-hero-art")
  const veil = hero.querySelector<HTMLElement>(".thl-veil")
  const canvas = hero.querySelector<HTMLCanvasElement>(".thl-embers")
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches

  // The long veil plays once per visit; later returns to the home page are quick.
  if (veil) {
    if (reduceMotion || sessionStorage.getItem("thl-veil-seen")) hero.classList.add("thl-quick")
    sessionStorage.setItem("thl-veil-seen", "1")
  }

  const onScroll = () => {
    if (!art) return
    const t = Math.min(window.scrollY / (window.innerHeight * 0.9), 1)
    art.style.opacity = String(1 - t * 0.82)
  }
  window.addEventListener("scroll", onScroll, { passive: true })
  onScroll()

  let raf = 0
  const ctx = canvas?.getContext("2d")
  type Ember = { x: number; y: number; r: number; vy: number; vx: number; life: number; max: number; hue: number }
  let embers: Ember[] = []
  const resize = () => {
    if (!canvas) return
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
  }
  const spawn = (): Ember => ({
    x: Math.random() * (canvas?.width ?? 0),
    y: (canvas?.height ?? 0) + Math.random() * 40,
    r: 0.6 + Math.random() * 1.8,
    vy: 0.35 + Math.random() * 0.9,
    vx: (Math.random() - 0.5) * 0.3,
    life: 0,
    max: 260 + Math.random() * 320,
    hue: 18 + Math.random() * 26,
  })
  const tick = () => {
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    const fade = art ? Number(art.style.opacity || 1) : 1
    for (const e of embers) {
      e.life++
      e.y -= e.vy
      e.x += e.vx + Math.sin((e.life + e.max) / 40) * 0.25
      const a = Math.sin((e.life / e.max) * Math.PI) * 0.85 * fade
      ctx.beginPath()
      ctx.fillStyle = `hsla(${e.hue}, 95%, 60%, ${a})`
      ctx.shadowColor = `hsla(${e.hue}, 100%, 55%, ${a})`
      ctx.shadowBlur = 8
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2)
      ctx.fill()
    }
    embers = embers.map((e) => (e.life >= e.max ? spawn() : e))
    raf = requestAnimationFrame(tick)
  }
  if (canvas && ctx && !reduceMotion) {
    resize()
    const count = Math.round(Math.min(70, window.innerWidth / 22))
    embers = Array.from({ length: count }, () => {
      const e = spawn()
      e.y = Math.random() * canvas.height
      e.life = Math.random() * e.max
      return e
    })
    window.addEventListener("resize", resize)
    raf = requestAnimationFrame(tick)
  }

  window.addCleanup(() => {
    cancelAnimationFrame(raf)
    window.removeEventListener("scroll", onScroll)
    window.removeEventListener("resize", resize)
  })
})

// ---------------------------------------------------------------------
// Your Journey So Far: a full-width, zoomable, pannable vector map built
// from the two markdown tables on the page ("Places on the map", "The
// journey"), so the journey is extended by editing the tables in Obsidian.
// ---------------------------------------------------------------------
document.addEventListener("nav", async () => {
  const host = document.querySelector<HTMLElement>("[data-journey]")
  if (!host) return
  const article = host.closest("article") ?? document.body
  const SVGNS = "http://www.w3.org/2000/svg"
  const mapUrl = host.dataset.map ?? ""
  const MAP_W = Number(host.dataset.mapWidth) || 1000
  const MAP_H = Number(host.dataset.mapHeight) || 700
  // A painted (raster) map can only be enlarged so far before it blurs.
  const raster = !/\.svg(\?|$)/i.test(mapUrl)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  const cleanups: (() => void)[] = []
  const on = <K extends keyof HTMLElementEventMap>(
    el: EventTarget,
    type: K | string,
    fn: (e: any) => void,
    opts?: AddEventListenerOptions,
  ) => {
    el.addEventListener(type, fn, opts)
    cleanups.push(() => el.removeEventListener(type, fn, opts))
  }
  window.addCleanup(() => cleanups.forEach((f) => f()))

  // ---- read the tables -------------------------------------------------
  const tableAfter = (id: string) => {
    const head = article.querySelector<HTMLElement>(`h2#${id}`)
    if (!head) return null
    const nodes: HTMLElement[] = [head]
    let el = head.nextElementSibling as HTMLElement | null
    while (el && el.tagName !== "H2") {
      nodes.push(el)
      const t = el.tagName === "TABLE" ? (el as HTMLTableElement) : el.querySelector("table")
      if (t) return { head, nodes, table: t }
      el = el.nextElementSibling as HTMLElement | null
    }
    return null
  }
  const rows = (t: HTMLTableElement) =>
    Array.from(t.querySelectorAll("tbody tr")).map((tr) => Array.from(tr.querySelectorAll("td")))

  // Atlas mode ("data-atlas"): one "Markers on the map" table with a Type
  // column (kingdom, region, capital or place) instead of a journey.
  const atlas = "atlas" in host.dataset
  const placesT = tableAfter(atlas ? "markers-on-the-map" : "places-on-the-map")
  const eventsT = atlas ? null : tableAfter("the-journey")
  if (!placesT || (!atlas && !eventsT)) return

  type Kind = "kingdom" | "region" | "capital" | "place"
  type Place = { key: string; name: string; x: number; y: number; link: string; kind: Kind; note: string }
  const kinds: Kind[] = ["kingdom", "region", "capital", "place"]
  const places = new Map<string, Place>()
  for (const c of rows(placesT.table)) {
    if (c.length < 3) continue
    const name = c[0].textContent!.trim()
    const key = name.toLowerCase()
    const x = Number(c[1].textContent), y = Number(c[2].textContent)
    if (!name || !isFinite(x) || !isFinite(y)) continue
    if (atlas) {
      const t = (c[3]?.textContent ?? "").trim().toLowerCase() as Kind
      places.set(key, { key, name, x, y, kind: kinds.includes(t) ? t : "place", link: c[4]?.innerHTML ?? "", note: c[5]?.textContent?.trim() ?? "" })
    } else {
      places.set(key, { key, name, x, y, kind: "place", link: c[3]?.innerHTML ?? "", note: "" })
    }
  }
  type Ev = { i: number; date: string; text: string; place: string; who: string; links: string }
  const events: Ev[] = (eventsT ? rows(eventsT.table) : [])
    .filter((c) => c.length >= 4)
    .map((c, i) => ({
      i,
      date: c[0].textContent!.trim(),
      text: c[1].textContent!.trim(),
      place: c[2].textContent!.trim(),
      who: c[3].textContent!.trim(),
      links: c[4]?.innerHTML ?? "",
    }))
  // Journey: "Sessions" table (Session | Places, comma-separated).
  const sessT = atlas ? null : tableAfter("sessions")
  const sessByPlace = new Map<string, string[]>()
  for (const c of sessT ? rows(sessT.table) : []) {
    if (c.length < 2) continue
    for (const pl of (c[1].textContent ?? "").split(",")) {
      const k = pl.trim().toLowerCase()
      if (!k) continue
      if (!sessByPlace.has(k)) sessByPlace.set(k, [])
      sessByPlace.get(k)!.push(c[0].innerHTML.trim())
    }
  }
  // Atlas: "War front" table (Name | Type | Points | Date | Show | Page | Note).
  // Points are "x,y" pairs separated by spaces: one pair for a marker, more for a line.
  const warT = atlas ? tableAfter("war-front") : null
  type War = { name: string; type: string; pts: [number, number][]; date: string; link: string; note: string }
  const wars: War[] = []
  for (const c of warT ? rows(warT.table) : []) {
    if (c.length < 5) continue
    const show = (c[4].textContent ?? "").trim().toLowerCase()
    if (!["yes", "y", "on", "true", "x", "✓"].includes(show)) continue
    const pts = (c[2].textContent ?? "")
      .trim()
      .split(/\s+/)
      .map((s) => s.split(",").map(Number))
      .filter((a) => a.length === 2 && a.every((n) => isFinite(n))) as [number, number][]
    if (!pts.length) continue
    wars.push({ name: c[0].textContent!.trim(), type: (c[1].textContent ?? "").trim().toLowerCase(), pts, date: c[3].textContent!.trim(), link: c[5]?.innerHTML ?? "", note: c[6]?.textContent?.trim() ?? "" })
  }
  ;[...placesT.nodes, ...(eventsT?.nodes ?? []), ...(sessT?.nodes ?? []), ...(warT?.nodes ?? [])].forEach((n) => n.classList.add("thl-journey-data"))

  const palette = ["#c0472f", "#3d7ca8", "#6f9a2d", "#9c5fb8", "#2f9c8c"]
  const partyColor = "#e0a64e"
  const isParty = (w: string) => w.toLowerCase() === "party"
  const people = Array.from(new Set(events.map((e) => e.who).filter((w) => !isParty(w))))
  const colorOf = (w: string) => (isParty(w) ? partyColor : palette[people.indexOf(w) % palette.length])
  const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!)

  // ---- build the stage ------------------------------------------------
  host.innerHTML = ""
  const stage = document.createElement("div")
  stage.className = atlas ? "thl-jmap thl-atlas" : "thl-jmap"
  stage.tabIndex = 0
  stage.setAttribute("aria-label", atlas ? "Map of Cheliax and its neighbors. Drag to pan, scroll or pinch to zoom." : "Map of the party's journey. Drag to pan, scroll or pinch to zoom.")

  const svg = document.createElementNS(SVGNS, "svg") as SVGSVGElement
  svg.setAttribute("class", "thl-jmap-svg")
  svg.setAttribute("role", "img")
  svg.setAttribute("aria-label", "Map of the party's journey")
  svg.setAttribute("preserveAspectRatio", "xMidYMid meet")
  svg.setAttribute("viewBox", `0 0 ${MAP_W} ${MAP_H}`)

  // Inline the base map so it stays sharp at every zoom level.
  const base = document.createElementNS(SVGNS, "g")
  base.setAttribute("id", "thl-jmap-base")
  svg.appendChild(base)
  const addImage = () => {
    const img = document.createElementNS(SVGNS, "image")
    img.setAttribute("href", mapUrl)
    img.setAttribute("width", String(MAP_W))
    img.setAttribute("height", String(MAP_H))
    img.setAttribute("preserveAspectRatio", "none")
    base.appendChild(img)
  }
  if (raster) addImage()
  else try {
    const res = await fetch(mapUrl)
    const doc = new DOMParser().parseFromString(await res.text(), "image/svg+xml")
    const root = doc.documentElement
    for (const attr of ["font-family"]) {
      const v = root.getAttribute(attr)
      if (v) base.setAttribute(attr, v)
    }
    Array.from(root.childNodes).forEach((n) => base.appendChild(document.importNode(n, true)))
  } catch {
    addImage()
  }
  if (!host.isConnected) return

  // Trails: each character's events plus the party's, in order.
  const trailLayer = document.createElementNS(SVGNS, "g")
  const trails = [...people, "Party"]
  for (const w of trails) {
    const seq = events
      .filter((e) => e.who === w || isParty(e.who))
      .map((e) => places.get(e.place.toLowerCase()))
      .filter((p): p is Place => !!p)
      .filter((p, k, a) => k === 0 || a[k - 1] !== p)
    if (seq.length < 2) continue
    let d = `M${seq[0].x} ${seq[0].y}`
    for (let k = 1; k < seq.length; k++) {
      const a = seq[k - 1], b = seq[k]
      const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18
      const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.18
      d += ` Q${mx} ${my} ${b.x} ${b.y}`
    }
    for (const cls of ["thl-trail-halo", "thl-trail"]) {
      const path = document.createElementNS(SVGNS, "path")
      path.setAttribute("d", d)
      path.setAttribute("class", cls)
      if (cls === "thl-trail") path.setAttribute("stroke", colorOf(w))
      trailLayer.appendChild(path)
    }
  }
  svg.appendChild(trailLayer)

  // Markers: one per place. Places with no events yet are drawn faintly.
  const byPlace = new Map<string, Ev[]>()
  events.forEach((e) => {
    const k = e.place.toLowerCase()
    if (!byPlace.has(k)) byPlace.set(k, [])
    byPlace.get(k)!.push(e)
  })
  const markerLayer = document.createElementNS(SVGNS, "g")
  const markers = new Map<string, SVGGElement>()
  // Atlas markers: kingdoms first so smaller pins draw on top of them.
  const atlasOrder = [...places.values()].sort((a, b) => kinds.indexOf(a.kind) - kinds.indexOf(b.kind))
  if (atlas) for (const p of atlasOrder) {
    const g = document.createElementNS(SVGNS, "g") as SVGGElement
    g.setAttribute("class", `thl-jmarker thl-amark k-${p.kind}`)
    g.setAttribute("tabindex", "0")
    g.setAttribute("role", "button")
    g.setAttribute("aria-label", `${p.name} (${p.kind})`)
    const r = { kingdom: 11, region: 9, capital: 7.5, place: 5 }[p.kind]
    const inner = document.createElementNS(SVGNS, "g")
    inner.setAttribute("class", "thl-jmarker-in")
    const big = p.kind === "kingdom" || p.kind === "region"
    inner.innerHTML =
      `<path class="thl-jmarker-pin" d="M0 ${r * 2.1} C${-r * 0.5} ${r * 1.2} ${-r} ${r * 0.6} ${-r} 0 A${r} ${r} 0 1 1 ${r} 0 C${r} ${r * 0.6} ${r * 0.5} ${r * 1.2} 0 ${r * 2.1} Z" transform="translate(0 ${-r * 2.1})"/>` +
      `<circle class="thl-amark-dot" cy="${-r * 2.1}" r="${r * (big ? 0.42 : 0.36)}"/>` +
      `<text class="thl-jmarker-label" y="${big ? 18 : 13}">${esc(p.name)}</text>`
    g.appendChild(inner)
    markerLayer.appendChild(g)
    markers.set(p.key, g)
    on(g, "click", (ev: MouseEvent) => {
      ev.stopPropagation()
      select(p.key, true)
    })
    on(g, "keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault()
        select(p.key, true)
      }
    })
  }
  for (const p of atlas ? [] : places.values()) {
    const evs = byPlace.get(p.key) ?? []
    const party = evs.some((e) => isParty(e.who))
    const color = evs.length ? colorOf(evs[evs.length - 1].who) : "#7a6a55"
    const g = document.createElementNS(SVGNS, "g") as SVGGElement
    g.setAttribute("class", `thl-jmarker${evs.length ? "" : " empty"}${party ? " party" : ""}`)
    g.setAttribute("tabindex", "0")
    g.setAttribute("role", "button")
    g.setAttribute("aria-label", `${p.name}: ${evs.length} event${evs.length === 1 ? "" : "s"}`)
    g.style.setProperty("--c", color)
    const inner = document.createElementNS(SVGNS, "g")
    inner.setAttribute("class", "thl-jmarker-in")
    const r = party ? 13 : 10
    inner.innerHTML =
      `<circle class="thl-jmarker-pulse" cy="${-r * 2.1}" r="${r + 4}"/>` +
      `<path class="thl-jmarker-pin" d="M0 ${r * 2.1} C${-r * 0.5} ${r * 1.2} ${-r} ${r * 0.6} ${-r} 0 A${r} ${r} 0 1 1 ${r} 0 C${r} ${r * 0.6} ${r * 0.5} ${r * 1.2} 0 ${r * 2.1} Z" transform="translate(0 ${-r * 2.1})"/>` +
      `<text class="thl-jmarker-num" y="${-r * 2.1 + 4}">${evs.length ? evs.map((e) => e.i + 1).join(",") : "·"}</text>` +
      `<text class="thl-jmarker-label" y="${14}">${esc(p.name)}</text>`
    g.appendChild(inner)
    markerLayer.appendChild(g)
    markers.set(p.key, g)
    on(g, "click", (ev: MouseEvent) => {
      ev.stopPropagation()
      select(p.key, true)
    })
    on(g, "keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault()
        select(p.key, true)
      }
    })
  }
  svg.appendChild(markerLayer)

  // War front layer (Atlas): lines and badges, toggled with the ⚔ button.
  const warNames: Record<string, string> = { front: "Front line", blockade: "Blockade", advance: "Advance", battle: "Battle", siege: "Under attack", burned: "Burned", freed: "Freed" }
  const warGlyph: Record<string, string> = {
    front: `<path d="M-5 -5L5 5M5 -5L-5 5M-6 -1L-1 -6M1 -6L6 -1"/>`,
    battle: `<path d="M-5 -5L5 5M5 -5L-5 5M-6 -1L-1 -6M1 -6L6 -1"/>`,
    blockade: `<path d="M-6 1Q-3 -3 0 1T6 1M-6 5Q-3 1 0 5T6 5"/>`,
    advance: `<path d="M-5 0H4M1 -3.5L4.5 0L1 3.5"/>`,
    siege: `<path d="M0 -6L1.6 -2L6 -2L2.5 0.8L3.8 5.5L0 2.7L-3.8 5.5L-2.5 0.8L-6 -2L-1.6 -2Z" class="fill"/>`,
    burned: `<path d="M0 -6.5C3 -3 5.5 0 4 3.5C3 6 -3 6 -4 3.5C-5 1 -2.5 -1 -1 -3.5C-0.5 -1.5 0.5 -1 1 -1.5C1.5 -3 0.8 -4.8 0 -6.5Z" class="fill"/>`,
    freed: `<path d="M-3.5 6V-6M-3.5 -6H5L3 -3L5 0H-3.5"/>`,
  }
  type WarIcon = { g: SVGGElement; x: number; y: number; rot: number }
  const warIcons: WarIcon[] = []
  const warLayer = document.createElementNS(SVGNS, "g")
  warLayer.setAttribute("class", "thl-war")
  wars.forEach((w, n) => {
    const t = warGlyph[w.type] ? w.type : "battle"
    if (w.pts.length > 1) {
      const d = "M" + w.pts.map((p) => p.join(" ")).join(" L")
      for (const cls of ["thl-war-halo", `thl-war-line t-${t}`, "thl-war-hit"]) {
        const path = document.createElementNS(SVGNS, "path")
        path.setAttribute("d", d)
        path.setAttribute("class", cls)
        warLayer.appendChild(path)
        if (cls === "thl-war-hit") on(path, "click", (ev: MouseEvent) => (ev.stopPropagation(), selectWar(n)))
      }
      if (t === "advance") {
        const [a, b] = w.pts.slice(-2)
        const head = document.createElementNS(SVGNS, "g") as SVGGElement
        head.setAttribute("class", "thl-war-head")
        head.innerHTML = `<path d="M-6 -11L8 0L-6 11Z"/>`
        warLayer.appendChild(head)
        warIcons.push({ g: head, x: b[0], y: b[1], rot: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI })
      }
    }
    const [x, y] = w.pts.length > 1 ? w.pts[Math.floor((w.pts.length - 1) / 2)].map((v, k) => (v + w.pts[Math.ceil((w.pts.length - 1) / 2)][k]) / 2) : w.pts[0]
    const g = document.createElementNS(SVGNS, "g") as SVGGElement
    g.setAttribute("class", `thl-war-icon t-${t}`)
    g.setAttribute("tabindex", "0")
    g.setAttribute("role", "button")
    g.setAttribute("aria-label", `${w.name} (${warNames[t]})`)
    g.innerHTML = `<circle r="11"/><g class="thl-war-glyph">${warGlyph[t]}</g><text class="thl-war-label" y="25">${esc(w.name)}</text>`
    warLayer.appendChild(g)
    warIcons.push({ g, x, y, rot: 0 })
    on(g, "click", (ev: MouseEvent) => (ev.stopPropagation(), selectWar(n)))
    on(g, "keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter" || ev.key === " ") (ev.preventDefault(), selectWar(n))
    })
  })
  svg.appendChild(warLayer)
  let warOn = wars.length > 0 && host.dataset.war !== "off"
  stage.classList.toggle("war-off", !warOn)
  stage.appendChild(svg)

  // ---- overlays --------------------------------------------------------
  const ui = document.createElement("div")
  ui.className = "thl-jmap-ui"
  ui.innerHTML = `
    ${atlas
      ? `<div class="thl-jmap-title"><a class="thl-jmap-kicker thl-atlas-home" href="../">← The Higher Law</a><b>The Atlas</b>
      <div class="thl-jmap-legend thl-alegend"><span><i class="k-kingdom"></i>Kingdoms</span><span><i class="k-region"></i>Regions</span><span><i class="k-capital"></i>Capitals, cities and keeps</span><span><i class="k-place"></i>Places</span></div>
      ${wars.length ? `<div class="thl-jmap-legend thl-wlegend">${[...new Set(wars.map((w) => (warGlyph[w.type] ? w.type : "battle")))].map((t) => `<span><i class="t-${t}"></i>${warNames[t]}</span>`).join("")}</div>` : ""}
      <p class="thl-atlas-tip">Zoom in to reveal more.</p></div>`
      : `<div class="thl-jmap-title"><span class="thl-jmap-kicker">The Lamplighters of Kantaria</span><b>Your Journey So Far</b>
      <div class="thl-jmap-legend">${trails
        .map((w) => `<span><i style="background:${colorOf(w)}"></i>${isParty(w) ? "The party" : esc(w)}</span>`)
        .join("")}</div></div>`}
    <div class="thl-jmap-tools" role="toolbar" aria-label="Map controls">
      <button type="button" data-act="in" aria-label="Zoom in" title="Zoom in">+</button>
      <button type="button" data-act="out" aria-label="Zoom out" title="Zoom out">−</button>
      <button type="button" data-act="reset" aria-label="Show the whole map" title="Show the whole map">⌂</button>
      <button type="button" data-act="full" aria-label="Full screen" title="Full screen">⛶</button>
      ${wars.length ? `<button type="button" data-act="war" aria-label="Show the war" aria-pressed="${warOn}" title="Show or hide the war">⚔</button>` : ""}
      ${atlas ? `<button type="button" data-act="find" aria-label="Search the map" aria-expanded="false" title="Search the map"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="M15 15l6 6"/></svg></button>` : ""}
      <button type="button" data-act="pick" aria-label="Pick coordinates" aria-pressed="false" title="Pick coordinates (or Alt+click)">⌖</button>
    </div>
    <div class="thl-jmap-mini" aria-hidden="true"></div>
    ${atlas ? `<div class="thl-atlas-find" hidden><input type="text" role="combobox" placeholder="Find a place" aria-label="Find a place on the map" aria-autocomplete="list" aria-expanded="true" aria-controls="thl-atlas-found" autocomplete="off" spellcheck="false"/><ul id="thl-atlas-found" role="listbox" aria-label="Places"></ul></div>` : ""}
    <div class="thl-jmap-panel" hidden></div>
    <div class="thl-jmap-hint" aria-hidden="true">Hold Ctrl and scroll to zoom</div>
    <div class="thl-jmap-pick" role="status" aria-live="polite" hidden></div>
    <div class="thl-jmap-dock">
      <button type="button" class="thl-jmap-dock-toggle" aria-expanded="true">Timeline</button>
      <ol class="thl-jtl"></ol>
    </div>`
  stage.appendChild(ui)
  host.appendChild(stage)

  const panel = ui.querySelector<HTMLElement>(".thl-jmap-panel")!
  const hint = ui.querySelector<HTMLElement>(".thl-jmap-hint")!
  const tl = ui.querySelector<HTMLOListElement>(".thl-jtl")!
  const dock = ui.querySelector<HTMLElement>(".thl-jmap-dock")!
  const dockToggle = ui.querySelector<HTMLButtonElement>(".thl-jmap-dock-toggle")!
  const fullBtn = ui.querySelector<HTMLButtonElement>('[data-act="full"]')!

  // Minimap: a second view of the same base map, with the viewport drawn on it.
  const mini = ui.querySelector<HTMLElement>(".thl-jmap-mini")!
  const miniSvg = document.createElementNS(SVGNS, "svg")
  miniSvg.setAttribute("viewBox", `0 0 ${MAP_W} ${MAP_H}`)
  miniSvg.innerHTML = `<use href="#thl-jmap-base"/><rect class="thl-jmap-view" x="0" y="0" width="${MAP_W}" height="${MAP_H}"/>`
  mini.appendChild(miniSvg)
  mini.style.aspectRatio = `${MAP_W} / ${MAP_H}`
  const viewRect = miniSvg.querySelector("rect")!

  // Timeline cards.
  const cards = events.map((e) => {
    const li = document.createElement("li")
    li.className = "thl-jtl-item"
    li.tabIndex = 0
    li.style.setProperty("--who", colorOf(e.who))
    li.innerHTML = `<span class="thl-jtl-num">${e.i + 1}</span><span class="thl-jtl-date">${esc(e.date)}</span><span class="thl-jtl-text">${esc(e.text)}</span><span class="thl-jtl-who">${esc(e.who)}</span>`
    const go = () => select(e.place.toLowerCase(), true)
    on(li, "click", go)
    on(li, "keydown", (ev: KeyboardEvent) => {
      if (ev.key === "Enter") go()
    })
    tl.appendChild(li)
    return li
  })
  on(dockToggle, "click", () => {
    const open = !dock.classList.toggle("closed")
    dockToggle.setAttribute("aria-expanded", String(open))
  })

  // Data toggle under the map.
  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "thl-btn thl-journey-toggle"
  const recordName = atlas ? "markers" : "record"
  toggle.textContent = `Show the ${recordName}`
  on(toggle, "click", () => {
    const shown = article.classList.toggle("thl-journey-show-data")
    toggle.textContent = `${shown ? "Hide" : "Show"} the ${recordName}`
  })
  host.appendChild(toggle)

  let pickDot: SVGGElement | null = null
  // ---- camera ----------------------------------------------------------
  // k = screen pixels per map unit; (cx, cy) = map point at the stage centre.
  let cw = 1, ch = 1, kFit = 1
  const cam = { cx: MAP_W / 2, cy: MAP_H / 2, k: 1 }
  const goal = { cx: MAP_W / 2, cy: MAP_H / 2, k: 1 }
  let raf = 0
  let fly: { from: typeof cam; to: typeof cam; t0: number; dur: number } | null = null

  const kMin = () => kFit
  const kMax = () => (raster ? Math.max(kFit * 1.01, 2.5) : Math.max(kFit * 9, 4))
  const clampK = (k: number) => Math.min(kMax(), Math.max(kMin(), k))
  function clampC(c: typeof cam) {
    const w = cw / c.k, h = ch / c.k
    const pad = (40 * MAP_W) / 1000
    c.cx = w >= MAP_W ? MAP_W / 2 : Math.min(MAP_W - w / 2 + pad, Math.max(w / 2 - pad, c.cx))
    c.cy = h >= MAP_H ? MAP_H / 2 : Math.min(MAP_H - h / 2 + pad, Math.max(h / 2 - pad, c.cy))
    return c
  }
  function render() {
    const w = cw / cam.k, h = ch / cam.k
    const x = cam.cx - w / 2, y = cam.cy - h / 2
    svg.setAttribute("viewBox", `${x} ${y} ${w} ${h}`)
    // Keep markers and trails the same size on screen at every zoom.
    const s = 1 / cam.k
    svg.style.setProperty("--s", String(s))
    markers.forEach((g, key) => {
      const p = places.get(key)!
      g.setAttribute("transform", `translate(${p.x} ${p.y}) scale(${s})`)
    })
    warIcons.forEach((w) => w.g.setAttribute("transform", `translate(${w.x} ${w.y}) scale(${s})${w.rot ? ` rotate(${w.rot})` : ""}`))
    if (pickDot?.dataset.x) {
      pickDot.setAttribute("transform", `translate(${pickDot.dataset.x} ${pickDot.dataset.y}) scale(${s})`)
    }
    viewRect.setAttribute("x", String(Math.max(0, x)))
    viewRect.setAttribute("y", String(Math.max(0, y)))
    viewRect.setAttribute("width", String(Math.min(MAP_W, x + w) - Math.max(0, x)))
    viewRect.setAttribute("height", String(Math.min(MAP_H, y + h) - Math.max(0, y)))
    stage.classList.toggle("zoomed", cam.k > kFit * 1.05)
    if (atlas) {
      const z = cam.k / kFit
      stage.dataset.tier = z >= 3.4 ? "2" : z >= 1.7 ? "1" : "0"
    }
  }
  function tick(now: number) {
    raf = 0
    if (fly) {
      const t = Math.min(1, (now - fly.t0) / fly.dur)
      const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2
      const lk = Math.log(fly.from.k) + (Math.log(fly.to.k) - Math.log(fly.from.k)) * e
      cam.k = Math.exp(lk)
      cam.cx = fly.from.cx + (fly.to.cx - fly.from.cx) * e
      cam.cy = fly.from.cy + (fly.to.cy - fly.from.cy) * e
      if (t >= 1) {
        Object.assign(goal, fly.to)
        fly = null
      }
    } else {
      const a = reduceMotion ? 1 : 0.22
      cam.k = Math.exp(Math.log(cam.k) + (Math.log(goal.k) - Math.log(cam.k)) * a)
      cam.cx += (goal.cx - cam.cx) * a
      cam.cy += (goal.cy - cam.cy) * a
    }
    render()
    const settled = !fly && Math.abs(cam.k - goal.k) < goal.k * 1e-3 && Math.abs(cam.cx - goal.cx) < 0.05 && Math.abs(cam.cy - goal.cy) < 0.05
    if (!settled) raf = requestAnimationFrame(tick)
    else Object.assign(cam, goal), render()
  }
  const kick = () => {
    if (!raf) raf = requestAnimationFrame(tick)
  }
  const setGoal = (g: Partial<typeof cam>, instant = false) => {
    fly = null
    Object.assign(goal, g)
    goal.k = clampK(goal.k)
    clampC(goal)
    if (instant) Object.assign(cam, goal), render()
    else kick()
  }
  function flyTo(cx: number, cy: number, k: number) {
    const to = clampC({ cx, cy, k: clampK(k) })
    if (reduceMotion) return setGoal(to, true)
    const dist = Math.hypot(to.cx - cam.cx, to.cy - cam.cy) * cam.k
    fly = { from: { ...cam }, to, t0: performance.now(), dur: Math.min(1400, 500 + dist * 0.6) }
    kick()
  }
  function zoomAt(px: number, py: number, factor: number) {
    const base = fly ? cam : goal
    fly = null
    const k2 = clampK(base.k * factor)
    const mx = base.cx + (px - cw / 2) / base.k
    const my = base.cy + (py - ch / 2) / base.k
    setGoal({ k: k2, cx: mx - (px - cw / 2) / k2, cy: my - (py - ch / 2) / k2 })
  }
  function measure(first = false) {
    const r = stage.getBoundingClientRect()
    const oldFit = kFit
    cw = Math.max(1, r.width)
    ch = Math.max(1, r.height)
    kFit = Math.min(cw / MAP_W, ch / MAP_H)
    if (first) {
      Object.assign(cam, { cx: MAP_W / 2, cy: MAP_H / 2, k: kFit })
      Object.assign(goal, cam)
    } else {
      const ratio = kFit / oldFit
      cam.k = clampK(cam.k * ratio)
      goal.k = clampK(goal.k * ratio)
      clampC(cam)
      clampC(goal)
    }
    render()
    const title = ui.querySelector<HTMLElement>(".thl-jmap-title")
    if (title && !window.matchMedia("(max-width: 800px)").matches) panel.style.top = `${title.offsetTop + title.offsetHeight + 10}px`
    else panel.style.top = ""
  }
  measure(true)
  const ro = new ResizeObserver(() => measure())
  ro.observe(stage)
  cleanups.push(() => ro.disconnect())
  cleanups.push(() => raf && cancelAnimationFrame(raf))

  // ---- input -----------------------------------------------------------
  const isFull = () => document.fullscreenElement === stage || stage.classList.contains("full")
  let hintTimer = 0
  on(
    stage,
    "wheel",
    (e: WheelEvent) => {
      if ((e.target as HTMLElement).closest(".thl-jmap-dock, .thl-jmap-panel, .thl-atlas-find")) return
      if (!atlas && !isFull() && !e.ctrlKey && !e.metaKey) {
        hint.classList.add("show")
        clearTimeout(hintTimer)
        hintTimer = window.setTimeout(() => hint.classList.remove("show"), 1200)
        return
      }
      e.preventDefault()
      const r = stage.getBoundingClientRect()
      const dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-dy * 0.0022))
    },
    { passive: false },
  )

  const pts = new Map<number, { x: number; y: number }>()
  let pinch: { d: number; k: number; mx: number; my: number } | null = null
  let dragged = false
  let vel = { x: 0, y: 0, t: 0 }
  on(svg, "pointerdown", (e: PointerEvent) => {
    if (e.button !== 0) return
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
    dragged = false
    fly = null
    Object.assign(goal, cam)
    vel = { x: 0, y: 0, t: performance.now() }
    if (pts.size === 2) {
      const [a, b] = [...pts.values()]
      const r = stage.getBoundingClientRect()
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), k: cam.k, mx: (a.x + b.x) / 2 - r.left, my: (a.y + b.y) / 2 - r.top }
    }
    stage.classList.add("grabbing")
  })
  on(svg, "pointermove", (e: PointerEvent) => {
    const prev = pts.get(e.pointerId)
    if (!prev) return
    const cur = { x: e.clientX, y: e.clientY }
    pts.set(e.pointerId, cur)
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()]
      const d = Math.hypot(a.x - b.x, a.y - b.y)
      const k2 = clampK((pinch.k * d) / pinch.d)
      zoomAt(pinch.mx, pinch.my, k2 / goal.k)
      dragged = true
      return
    }
    const dx = cur.x - prev.x, dy = cur.y - prev.y
    if (!dragged && Math.abs(dx) + Math.abs(dy) > 2) {
      dragged = true
      // Capture only once a drag starts, so plain clicks still reach markers.
      if (!svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId)
    }
    const now = performance.now()
    const dt = Math.max(1, now - vel.t)
    vel = { x: (dx / dt) * 16, y: (dy / dt) * 16, t: now }
    goal.cx -= dx / cam.k
    goal.cy -= dy / cam.k
    clampC(goal)
    Object.assign(cam, goal)
    render()
  })
  const end = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return
    pts.delete(e.pointerId)
    if (pts.size < 2) pinch = null
    if (pts.size === 0) {
      stage.classList.remove("grabbing")
      // A little inertia after a fling.
      if (!reduceMotion && performance.now() - vel.t < 80 && Math.hypot(vel.x, vel.y) > 2) {
        setGoal({ cx: goal.cx - (vel.x * 6) / cam.k, cy: goal.cy - (vel.y * 6) / cam.k })
      }
    }
  }
  on(svg, "pointerup", end)
  on(svg, "pointercancel", end)
  on(svg, "click", (e: MouseEvent) => {
    if (dragged) e.stopPropagation()
  }, { capture: true })
  on(svg, "dblclick", (e: MouseEvent) => {
    const r = stage.getBoundingClientRect()
    zoomAt(e.clientX - r.left, e.clientY - r.top, e.shiftKey ? 0.5 : 2)
  })

  on(stage, "keydown", (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("a, .thl-jtl-item, .thl-jmarker, button, input")) {
      if (e.key !== "Escape") return
    }
    const step = 80 / cam.k
    const map: Record<string, () => void> = {
      "+": () => zoomAt(cw / 2, ch / 2, 1.5),
      "=": () => zoomAt(cw / 2, ch / 2, 1.5),
      "-": () => zoomAt(cw / 2, ch / 2, 1 / 1.5),
      "0": () => flyTo(MAP_W / 2, MAP_H / 2, kFit),
      ArrowLeft: () => setGoal({ cx: goal.cx - step }),
      ArrowRight: () => setGoal({ cx: goal.cx + step }),
      ArrowUp: () => setGoal({ cy: goal.cy - step }),
      ArrowDown: () => setGoal({ cy: goal.cy + step }),
      Escape: () => {
        if (stage.classList.contains("full")) setFull(false)
        else closePanel()
      },
    }
    const f = map[e.key]
    if (f) {
      e.preventDefault()
      f()
    }
  })

  // Minimap: click or drag to move the view.
  const miniMove = (e: PointerEvent) => {
    const r = miniSvg.getBoundingClientRect()
    setGoal({ cx: ((e.clientX - r.left) / r.width) * MAP_W, cy: ((e.clientY - r.top) / r.height) * MAP_H })
  }
  on(miniSvg, "pointerdown", (e: PointerEvent) => {
    miniSvg.setPointerCapture(e.pointerId)
    miniMove(e)
  })
  on(miniSvg, "pointermove", (e: PointerEvent) => {
    if (miniSvg.hasPointerCapture(e.pointerId)) miniMove(e)
  })

  // ---- toolbar and fullscreen ------------------------------------------
  function setFull(want: boolean) {
    const native = !!stage.requestFullscreen
    if (want) {
      if (native) stage.requestFullscreen().catch(() => stage.classList.add("full"))
      else stage.classList.add("full")
      if (!native) document.documentElement.classList.add("thl-jmap-lock")
    } else {
      if (document.fullscreenElement) document.exitFullscreen()
      stage.classList.remove("full")
      document.documentElement.classList.remove("thl-jmap-lock")
    }
  }
  on(document, "fullscreenchange", () => {
    const f = document.fullscreenElement === stage
    fullBtn.setAttribute("aria-label", f ? "Leave full screen" : "Full screen")
    fullBtn.title = f ? "Leave full screen" : "Full screen"
    stage.focus({ preventScroll: true })
  })
  function setWar(v: boolean) {
    warOn = v
    stage.classList.toggle("war-off", !v)
    ui.querySelector('[data-act="war"]')?.setAttribute("aria-pressed", String(v))
  }

  // Atlas search: every pin, plus war markers whose name has no pin.
  const findBox = ui.querySelector<HTMLElement>(".thl-atlas-find")
  const findBtn = ui.querySelector<HTMLButtonElement>('[data-act="find"]')
  function setFind(v: boolean) {
    if (!findBox || !findBtn) return
    findBox.hidden = !v
    findBtn.setAttribute("aria-expanded", String(v))
    if (v) {
      const input = findBox.querySelector("input")!
      input.value = ""
      input.dispatchEvent(new Event("input"))
      input.focus({ preventScroll: true })
    }
  }
  if (findBox) {
    const input = findBox.querySelector("input")!
    const list = findBox.querySelector("ul")!
    const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().trim().replace(/^the\s+/, "")
    const kindName = { kingdom: "Kingdom", region: "Region", capital: "City or keep", place: "Place" }
    const all = [...places.values()].map((p) => ({ name: p.name, kind: kindName[p.kind], go: () => select(p.key, true) }))
    const taken = new Set(all.map((a) => plain(a.name)))
    wars.forEach((w, n) => {
      if (!taken.has(plain(w.name))) all.push({ name: w.name, kind: "War", go: () => (setWar(true), selectWar(n)) })
    })
    all.sort((a, b) => plain(a.name).localeCompare(plain(b.name)))
    let found = all, at = 0
    const mark = () => {
      ;[...list.children].forEach((li, n) => li.setAttribute("aria-selected", String(n === at)))
      const cur = list.children[at] as HTMLElement | undefined
      if (cur?.id) input.setAttribute("aria-activedescendant", cur.id)
      else input.removeAttribute("aria-activedescendant")
      cur?.scrollIntoView({ block: "nearest" })
    }
    const choose = (n: number) => {
      const hit = found[n]
      if (!hit) return
      setFind(false)
      stage.focus({ preventScroll: true })
      hit.go()
    }
    on(input, "input", () => {
      const q = plain(input.value)
      // Names that start with the search first, then words that do, then the rest.
      const rank = (s: string) => (s.startsWith(q) ? 0 : s.includes(` ${q}`) ? 1 : s.includes(q) ? 2 : 3)
      found = q ? all.filter((a) => rank(plain(a.name)) < 3).sort((a, b) => rank(plain(a.name)) - rank(plain(b.name))) : all
      at = 0
      list.innerHTML = found.length
        ? found.map((a, n) => `<li role="option" id="thl-found-${n}" data-n="${n}"><b>${esc(a.name)}</b><span>${a.kind}</span></li>`).join("")
        : `<li class="none">No place by that name on the map.</li>`
      list.scrollTop = 0
      mark()
    })
    on(input, "keydown", (e: KeyboardEvent) => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        if (found.length) at = (at + (e.key === "ArrowDown" ? 1 : -1) + found.length) % found.length
        mark()
      } else if (e.key === "Enter") {
        e.preventDefault()
        choose(at)
      } else if (e.key === "Escape") {
        e.preventDefault()
        setFind(false)
        findBtn?.focus({ preventScroll: true })
      }
      e.stopPropagation()
    })
    on(list, "click", (e: MouseEvent) => {
      const li = (e.target as HTMLElement).closest<HTMLElement>("[data-n]")
      if (li) choose(Number(li.dataset.n))
    })
    on(svg, "pointerdown", () => setFind(false))
  }
  on(ui.querySelector(".thl-jmap-tools")!, "click", (e: MouseEvent) => {
    const act = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")?.dataset.act
    if (act === "in") zoomAt(cw / 2, ch / 2, 1.6)
    if (act === "out") zoomAt(cw / 2, ch / 2, 1 / 1.6)
    if (act === "reset") flyTo(MAP_W / 2, MAP_H / 2, kFit)
    if (act === "full") setFull(!isFull())
    if (act === "pick") setPick(!pickMode)
    if (act === "find") setFind(!!findBox?.hidden)
    if (act === "war") {
      setWar(!warOn)
      if (!warOn && warIcons.some((w) => w.g.classList.contains("active"))) closePanel()
    }
  })

  // ---- pick mode: click (or Alt+click) to read map coordinates --------------
  // The numbers are the X and Y for the "Places on the map" table, and are
  // copied as "X | Y" so they paste straight into a row.
  let pickMode = false
  const pickBtn = ui.querySelector<HTMLButtonElement>('[data-act="pick"]')!
  const pickOut = ui.querySelector<HTMLElement>(".thl-jmap-pick")!
  pickDot = document.createElementNS(SVGNS, "g") as SVGGElement
  pickDot.setAttribute("class", "thl-jpick-dot")
  pickDot.innerHTML = `<circle r="9"/><path d="M-16 0H-5M5 0H16M0 -16V-5M0 5V16"/>`
  pickDot.style.display = "none"
  svg.appendChild(pickDot)
  let pickTimer = 0
  function setPick(v: boolean) {
    pickMode = v
    stage.classList.toggle("picking", v)
    pickBtn.setAttribute("aria-pressed", String(v))
    if (v) showPick("Pick mode: click the map to read X and Y")
  }
  function showPick(text: string) {
    pickOut.textContent = text
    pickOut.hidden = false
    clearTimeout(pickTimer)
    pickTimer = window.setTimeout(() => (pickOut.hidden = true), 6000)
  }
  on(window, "keydown", (e: KeyboardEvent) => {
    if (e.key === "Alt") stage.classList.add("picking")
  })
  on(window, "keyup", (e: KeyboardEvent) => {
    if (e.key === "Alt" && !pickMode) stage.classList.remove("picking")
  })
  on(
    svg,
    "click",
    (e: MouseEvent) => {
      if (dragged || !(pickMode || e.altKey)) return
      e.preventDefault()
      e.stopImmediatePropagation()
      const r = stage.getBoundingClientRect()
      const x = Math.round(cam.cx + (e.clientX - r.left - cw / 2) / cam.k)
      const y = Math.round(cam.cy + (e.clientY - r.top - ch / 2) / cam.k)
      if (x < 0 || y < 0 || x > MAP_W || y > MAP_H) return showPick("That spot is off the map")
      pickDot.style.display = ""
      pickDot.dataset.x = String(x)
      pickDot.dataset.y = String(y)
      render()
      const text = `${x} | ${y}`
      const done = () => showPick(`X ${x}, Y ${y}  (copied "${text}")`)
      navigator.clipboard?.writeText(text).then(done, () => showPick(`X ${x}, Y ${y}`)) ?? showPick(`X ${x}, Y ${y}`)
    },
    { capture: true },
  )

  // ---- selection --------------------------------------------------------
  function closePanel() {
    panel.hidden = true
    markers.forEach((g) => g.classList.remove("active"))
    cards.forEach((c) => c.classList.remove("active"))
    warIcons.forEach((w) => w.g.classList.remove("active"))
  }
  // "The Aspodean Wall" and a link reading "Aspodean Wall" are the same name.
  const bare = (s: string) => s.trim().toLowerCase().replace(/^the\s+/, "")
  function panelLinkText(html: string) {
    const d = document.createElement("div")
    d.innerHTML = html
    return bare(d.textContent ?? "")
  }
  function selectWar(n: number) {
    const w = wars[n]
    const t = warGlyph[w.type] ? w.type : "battle"
    markers.forEach((g) => g.classList.remove("active"))
    warIcons.forEach((i) => i.g.classList.toggle("active", i.g.getAttribute("aria-label") === `${w.name} (${warNames[t]})`))
    panel.innerHTML =
      `<button type="button" class="thl-jmap-close" aria-label="Close">×</button>` +
      `<span class="thl-atlas-kind thl-war-kind t-${t}">${warNames[t]}</span>` +
      `<div class="thl-jmap-place">${w.link || esc(w.name)}</div>` +
      (w.link && panelLinkText(w.link) !== bare(w.name) ? `<p class="thl-war-name">${esc(w.name)}</p>` : "") +
      (w.date ? `<p class="thl-war-date">${esc(w.date)}</p>` : "") +
      (w.note ? `<p class="thl-atlas-note">${esc(w.note)}</p>` : "")
    panel.hidden = false
    panel.querySelector(".thl-jmap-close")!.addEventListener("click", closePanel)
    const xs = w.pts.map((p) => p[0]), ys = w.pts.map((p) => p[1])
    const span = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys), 1)
    const k = Math.min(Math.max(cam.k, kFit * 2), Math.max(kFit, (Math.min(cw, ch) * 0.6) / span))
    flyTo((Math.max(...xs) + Math.min(...xs)) / 2, (Math.max(...ys) + Math.min(...ys)) / 2, w.pts.length > 1 ? k : Math.max(cam.k, kFit * 2.4))
  }
  function select(k: string, move: boolean) {
    const p = places.get(k)
    if (!p) return
    markers.forEach((g, key) => g.classList.toggle("active", key === k))
    cards.forEach((c, n) => c.classList.toggle("active", events[n].place.toLowerCase() === k))
    const evs = byPlace.get(k) ?? []
    if (atlas) {
      const label = { kingdom: "Kingdom", region: "Region", capital: "Capital, city or keep", place: "Place" }[p.kind]
      panel.innerHTML =
        `<button type="button" class="thl-jmap-close" aria-label="Close">×</button>` +
        `<span class="thl-atlas-kind k-${p.kind}">${label}</span>` +
        `<div class="thl-jmap-place">${p.link || esc(p.name)}</div>` +
        (p.note ? `<p class="thl-atlas-note">${esc(p.note)}</p>` : "")
      panel.hidden = false
      panel.querySelector(".thl-jmap-close")!.addEventListener("click", closePanel)
      const zoom = { kingdom: 1.8, region: 2.2, capital: 3.6, place: 4.5 }[p.kind]
      if (move) flyTo(p.x, p.y, Math.max(cam.k, kFit * zoom))
      return
    }
    panel.innerHTML =
      `<button type="button" class="thl-jmap-close" aria-label="Close">×</button>` +
      `<div class="thl-jmap-place">${p.link || esc(p.name)}</div>` +
      ((sessByPlace.get(k) ?? []).length
        ? `<div class="thl-jmap-sess"><span>Sessions here</span><ul>${sessByPlace.get(k)!.map((l) => `<li>${l}</li>`).join("")}</ul></div>`
        : "") +
      (evs.length
        ? evs
            .map(
              (e) =>
                `<div class="thl-jmap-ev" style="--who:${colorOf(e.who)}"><span class="thl-jmap-ev-n">${e.i + 1}</span><div><b>${esc(e.date)}</b><span class="thl-jmap-ev-who">${esc(e.who)}</span><p>${esc(e.text)}</p>${e.links ? `<span class="thl-jmap-ev-links">${e.links}</span>` : ""}</div></div>`,
            )
            .join("")
        : `<p class="thl-jmap-empty">Nothing has happened here yet.</p>`)
    panel.hidden = false
    panel.querySelector(".thl-jmap-close")!.addEventListener("click", closePanel)
    cards.find((c) => c.classList.contains("active"))?.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" })
    if (move) flyTo(p.x, p.y, Math.max(cam.k, kFit * 2.6))
  }
  on(svg, "click", (e: MouseEvent) => {
    if (!(e.target as Element).closest(".thl-jmarker, .thl-war-icon, .thl-war-hit")) closePanel()
  })

  // Open on the latest event, without moving the camera.
  const last = events[events.length - 1]
  if (last) select(last.place.toLowerCase(), false)

  // Atlas deep link: The-Atlas#at-<slug of marker name> flies to that pin.
  // Place pages link here from their infobox ("Show on the Atlas").
  if (atlas) {
    const slug = (s: string) => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    const want = decodeURIComponent(location.hash.replace(/^#at-/, ""))
    const hit = location.hash.startsWith("#at-") ? [...places.values()].find((p) => slug(p.name) === want) : undefined
    if (hit) {
      const t = window.setTimeout(() => (measure(), select(hit.key, true)), 350)
      cleanups.push(() => clearTimeout(t))
    }
    // The-Atlas#war-latest flies to the most recent war row (by its Date column).
    if (location.hash === "#war-latest" && wars.length) {
      const months = ["abadius", "calistril", "pharast", "gozran", "desnus", "sarenith", "erastus", "arodus", "rova", "lamashan", "neth", "kuthona"]
      const when = (d: string) => {
        const y = Number(d.match(/\d{4}/)?.[0] ?? 0)
        return y * 13 + months.findIndex((m) => d.toLowerCase().includes(m)) + 1
      }
      let best = 0
      wars.forEach((w, i) => { if (when(w.date) >= when(wars[best].date)) best = i })
      const t = window.setTimeout(() => (measure(), selectWar(best)), 350)
      cleanups.push(() => clearTimeout(t))
    }
  }
})

// Lantern-in-the-dark preview: the light follows the pointer.
document.addEventListener("nav", () => {
  const dark = document.querySelector<HTMLElement>(".thl-lantern-dark")
  if (!dark) return
  const move = (e: PointerEvent) => {
    const r = dark.getBoundingClientRect()
    dark.style.setProperty("--lx", `${e.clientX - r.left}px`)
    dark.style.setProperty("--ly", `${e.clientY - r.top}px`)
  }
  dark.addEventListener("pointermove", move)
  window.addCleanup(() => dark.removeEventListener("pointermove", move))
})

// Lamplighters' Board load-in: move the quote carousel under the board,
// and aim the rising lantern at the hanging one.
document.addEventListener("nav", () => {
  const quest = document.querySelector<HTMLElement>(".thl-quest")
  if (!quest) return
  const slot = document.querySelector<HTMLElement>("[data-thl-carousel-slot]")
  const src = document.querySelector<HTMLElement>(".thl-carousel-src")
  if (slot && src) {
    while (src.firstChild) slot.appendChild(src.firstChild)
  }
  // Bring the site search out of the hidden sidebar and under the board.
  const searchSlot = document.querySelector<HTMLElement>("[data-thl-search-slot]")
  const search = document.querySelector<HTMLElement>(".sidebar .search")
  if (searchSlot && search) searchSlot.appendChild(search)
  const fly = document.querySelector<HTMLElement>(".thl-fly-lantern")
  const hang = quest.querySelector<HTMLElement>(".thl-hang-lantern")
  // The full opening plays on every visit to the home page.
  if (fly && hang) {
    window.scrollTo(0, 0)
    const r = hang.getBoundingClientRect()
    fly.style.setProperty("--tx", `${r.left + r.width / 2}px`)
    fly.style.setProperty("--ty", `${r.top + r.height / 2}px`)
  }
})

// ---------------------------------------------------------------------
// Scrolling timeline ("data-timeline"): reads the first table after the
// host (Year | Event) and the table under "## The campaign" (Date | Event),
// and lays them out left to right, grouped into eras from data-eras
// ("Name|from|to;Name|from|to").
// ---------------------------------------------------------------------
document.addEventListener("nav", () => {
  const host = document.querySelector<HTMLElement>("[data-timeline]")
  if (!host) return
  const article = host.closest("article") ?? document.body
  const yearOf = (s: string) => Number((s.match(/\d{4}/) ?? ["0"])[0])
  type Item = { year: number; date: string; html: string; camp: boolean; now: boolean }
  const items: Item[] = []
  const take = (table: HTMLTableElement | null, camp: boolean) => {
    if (!table) return
    table.classList.add("thl-journey-data")
    for (const tr of Array.from(table.querySelectorAll("tbody tr"))) {
      const c = tr.querySelectorAll("td")
      if (c.length < 2) continue
      const date = c[0].textContent!.trim()
      items.push({ year: yearOf(date), date, html: c[1].innerHTML, camp, now: !!c[0].querySelector("strong") })
    }
  }
  const tableIn = (n: Element | null) => (n?.tagName === "TABLE" ? (n as HTMLTableElement) : n?.querySelector("table") ?? null)
  let el = host.nextElementSibling
  while (el && !tableIn(el) && el.tagName !== "H2") el = el.nextElementSibling
  const mainT = tableIn(el)
  if (mainT) (el as HTMLElement).classList.add("thl-journey-data")
  take(mainT, false)
  const campHead = article.querySelector<HTMLElement>("h2#the-campaign")
  if (campHead) {
    let n = campHead.nextElementSibling
    while (n && n.tagName !== "H2") {
      n.classList.add("thl-journey-data")
      take(tableIn(n), true)
      n = n.nextElementSibling
    }
    campHead.classList.add("thl-journey-data")
  }
  if (!items.length) return
  items.sort((a, b) => a.year - b.year)
  const parse = (v: string | undefined) => (v ?? "")
    .split(";")
    .map((s) => s.split("|"))
    .filter((a) => a.length === 3)
    .map(([name, from, to]) => ({ name: name.trim(), from: Number(from), to: Number(to) }))
  const ages = parse(host.dataset.ages)
  const eras = parse(host.dataset.eras)
  const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!)

  host.innerHTML = ""
  const wrap = document.createElement("div")
  wrap.className = "thl-tline"
  const track = document.createElement("div")
  track.className = "thl-tline-track"
  track.style.setProperty("--n", String(items.length + 1))
  // Age bands on top, era bands under them.
  const bands = (list: { name: string; from: number; to: number }[], cls: string) => {
    const find = (y: number) => list.find((e) => y >= e.from && y <= e.to)
    let col = 1
    while (col <= items.length) {
      const era = find(items[col - 1].year)
      let span = 1
      while (col + span <= items.length && find(items[col + span - 1].year) === era) span++
      const band = document.createElement("div")
      band.className = "thl-tline-era" + cls + (era ? "" : " none")
      band.style.gridColumn = `${col} / span ${span}`
      band.textContent = era?.name ?? ""
      track.appendChild(band)
      col += span
    }
  }
  if (ages.length) bands(ages, " age")
  bands(eras, "")
  let nowEl: HTMLElement | null = null
  items.forEach((it, i) => {
    const up = i % 2 === 0
    const card = document.createElement("div")
    card.className = `thl-tline-card ${up ? "up" : "down"}${it.camp ? " camp" : ""}${it.now ? " now" : ""}`
    card.style.gridColumn = `${i + 1} / span 2`
    card.innerHTML = `<span class="thl-tline-date">${esc(it.date)}</span>${it.camp ? `<span class="thl-tline-tag">The party</span>` : ""}<div>${it.html}</div>`
    const dot = document.createElement("div")
    dot.className = `thl-tline-dot${it.camp ? " camp" : ""}${it.now ? " now" : ""}`
    dot.style.gridColumn = String(i + 1)
    track.append(card, dot)
    if (it.now) nowEl = dot
  })
  const axis = document.createElement("div")
  axis.className = "thl-tline-axis"
  track.appendChild(axis)
  wrap.appendChild(track)
  const bar = document.createElement("div")
  bar.className = "thl-tline-bar"
  bar.innerHTML = `<button type="button" class="thl-btn" data-go="start">⇤ The beginning</button><button type="button" class="thl-btn" data-go="now">Now ⇥</button><button type="button" class="thl-btn" data-go="table">Show the table</button>`
  host.append(wrap, bar)

  // The Timeline page opens with the timeline filling the window.
  const page = document.body.dataset.slug === "03-World/History/Timeline"
  const bleed = () => {
    if (!page) return
    host.style.marginLeft = "0px"
    host.style.width = `${document.documentElement.clientWidth}px`
    host.style.marginLeft = `${-host.getBoundingClientRect().left}px`
  }
  if (page) {
    host.classList.add("page")
    const card = document.createElement("div")
    card.className = "thl-ftitle thl-ttitle"
    card.innerHTML = `<a class="thl-fback" href="./">← History</a><b></b>`
    card.querySelector("b")!.textContent = document.querySelector(".article-title")?.textContent ?? "Timeline"
    const intro = host.previousElementSibling
    if (intro?.tagName === "P") card.appendChild(intro)
    host.appendChild(card)
    bleed()
    window.addEventListener("resize", bleed)
    window.addCleanup(() => window.removeEventListener("resize", bleed))
  }

  const goTo = (x: number) => wrap.scrollTo({ left: x, behavior: "smooth" })
  const goNow = () => goTo((nowEl ?? track.lastElementChild as HTMLElement).offsetLeft - wrap.clientWidth / 2)
  const onBar = (e: MouseEvent) => {
    const go = (e.target as HTMLElement).closest<HTMLElement>("[data-go]")?.dataset.go
    if (go === "start") goTo(0)
    if (go === "now") goNow()
    if (go === "table") {
      const shown = article.classList.toggle("thl-journey-show-data")
      ;(e.target as HTMLElement).textContent = shown ? "Hide the table" : "Show the table"
    }
  }
  bar.addEventListener("click", onBar)
  // Drag to scroll; turn a vertical wheel into a sideways scroll.
  let drag: { x: number; left: number } | null = null
  const down = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("a") || e.button !== 0) return
    drag = { x: e.clientX, left: wrap.scrollLeft }
    wrap.classList.add("grabbing")
  }
  const move = (e: PointerEvent) => {
    if (drag) wrap.scrollLeft = drag.left - (e.clientX - drag.x)
  }
  const up = () => ((drag = null), wrap.classList.remove("grabbing"))
  const wheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
    const max = wrap.scrollWidth - wrap.clientWidth
    if ((e.deltaY < 0 && wrap.scrollLeft <= 0) || (e.deltaY > 0 && wrap.scrollLeft >= max)) return
    e.preventDefault()
    wrap.scrollLeft += e.deltaY
  }
  wrap.addEventListener("pointerdown", down)
  window.addEventListener("pointermove", move)
  window.addEventListener("pointerup", up)
  wrap.addEventListener("wheel", wheel, { passive: false })
  window.addCleanup(() => {
    bar.removeEventListener("click", onBar)
    wrap.removeEventListener("pointerdown", down)
    window.removeEventListener("pointermove", move)
    window.removeEventListener("pointerup", up)
    wrap.removeEventListener("wheel", wheel)
  })
  requestAnimationFrame(() => (bleed(), (wrap.scrollLeft = (nowEl ?? (track.lastElementChild as HTMLElement)).offsetLeft - wrap.clientWidth / 2)))
})

// ---------------------------------------------------------------------
// Family trees: a "> [!family]" callout holding one nested list becomes a
// zoomable top-down tree. Each item: an optional portrait embed, the name
// (a link or bold text), then an italic role. An item whose name is
// UNKNOWN, or that is only italic text, is drawn as a gap in the record.
// ---------------------------------------------------------------------
document.addEventListener("nav", () => {
  const cleanups: (() => void)[] = []
  const on = (el: EventTarget, type: string, fn: (e: any) => void, opts?: AddEventListenerOptions) => {
    el.addEventListener(type, fn, opts)
    cleanups.push(() => el.removeEventListener(type, fn, opts))
  }
  window.addCleanup(() => cleanups.forEach((f) => f()))
  for (const content of Array.from(document.querySelectorAll<HTMLElement>('.callout[data-callout="family"] .callout-content'))) {
    const top = content.querySelector<HTMLUListElement>(":scope > ul")
    if (!top || content.querySelector(".thl-fview")) continue

    // ---- nodes ----
    for (const li of Array.from(top.querySelectorAll("li"))) {
      const node = document.createElement("div")
      node.className = "thl-fnode"
      const parts = Array.from(li.childNodes).filter((n) => !(n instanceof HTMLUListElement))
      const flat = parts.flatMap((n) => (n instanceof HTMLParagraphElement ? Array.from(n.childNodes) : [n]))
      parts.forEach((n) => n.remove())
      li.insertBefore(node, li.firstChild)
      const img = flat.find((n) => n instanceof HTMLImageElement) as HTMLImageElement | undefined
      const name = flat.find((n) => n instanceof HTMLAnchorElement || (n instanceof HTMLElement && n.tagName === "STRONG")) as HTMLElement | undefined
      // A "†" anywhere in the item's own text marks the person as dead.
      let dead = false
      for (const n of flat) if (n.nodeType === 3 && n.textContent!.includes("†")) { dead = true; n.textContent = n.textContent!.replace(/†\s*/g, "") }
      // "⚭ Name" at the end of an item marries this person to the card named Name.
      for (const n of flat) {
        const m = n.nodeType === 3 ? n.textContent!.match(/\s*⚭\s*(.+?)\s*$/) : null
        if (m) { node.dataset.spouse = m[1]; n.textContent = n.textContent!.slice(0, m.index) }
      }
      const rest = flat.filter((n) => n !== img && n !== name && !(n.nodeType === 3 && !n.textContent!.trim()))
      const unknown = !name || /^unknown$/i.test(name.textContent!.trim())
      const face = document.createElement(name instanceof HTMLAnchorElement ? "a" : "span")
      face.className = "thl-fface"
      if (name instanceof HTMLAnchorElement) {
        ;(face as HTMLAnchorElement).href = name.href
        face.setAttribute("tabindex", "-1")
        face.setAttribute("aria-hidden", "true")
      }
      if (img) {
        img.alt = name?.textContent ?? ""
        img.loading = "lazy"
        img.draggable = false
        face.appendChild(img)
      } else if (unknown) {
        face.textContent = "?"
        face.classList.add("mono")
      } else {
        const words = name!.textContent!.replace(/\b(Lord|Lady|Queen|King|Count|Countess)\b/g, "").trim().split(/\s+/)
        face.textContent = words.slice(0, 2).map((w) => w[0]).join("")
        face.classList.add("mono")
      }
      const label = name ?? Object.assign(document.createElement("strong"), { textContent: "Unknown" })
      label.classList.add("thl-fname")
      const role = document.createElement("span")
      role.className = "thl-frole"
      rest.forEach((n) => role.appendChild(n))
      node.append(face, label)
      if (role.textContent!.trim()) node.appendChild(role)
      if (unknown) node.classList.add("gap")
      if (dead) {
        node.classList.add("dead")
        const skull = document.createElement("span")
        skull.className = "thl-fskull"
        skull.title = "Dead"
        skull.textContent = "\u2620\uFE0E"
        node.appendChild(skull)
      }
      const kids = li.querySelector(":scope > ul")
      if (kids) {
        const btn = document.createElement("button")
        btn.type = "button"
        btn.className = "thl-ftoggle"
        btn.setAttribute("aria-label", "Fold or unfold this branch")
        btn.textContent = "−"
        node.appendChild(btn)
      }
    }

    // ---- marriages: a dotted line between husband and wife; their children hang from its middle ----
    const byName = new Map<string, HTMLElement>()
    top.querySelectorAll<HTMLElement>(".thl-fnode").forEach((n) => byName.set(n.querySelector(".thl-fname")!.textContent!.trim(), n))
    const couples: [HTMLElement, HTMLElement][] = []
    top.querySelectorAll<HTMLElement>(".thl-fnode[data-spouse]").forEach((n) => {
      const other = byName.get(n.dataset.spouse!)
      if (other && other !== n) {
        couples.push([n, other])
        n.closest("li")!.classList.add("thl-fwedded")
        other.closest("li")!.classList.add("thl-fwedded")
        ;(n as any).thlSpouse = other
        ;(other as any).thlSpouse = n
      }
    })
    const svgNS = "http://www.w3.org/2000/svg"
    const wed = document.createElementNS(svgNS, "svg")
    wed.setAttribute("class", "thl-fwed")
    const wedParts = couples.map(() => {
      const g = document.createElementNS(svgNS, "g")
      const line = document.createElementNS(svgNS, "path")
      const drop = document.createElementNS(svgNS, "path")
      drop.setAttribute("class", "drop")
      g.append(line, drop)
      wed.appendChild(g)
      return { g, line, drop }
    })

    // ---- stage ----
    const view = document.createElement("div")
    view.className = "thl-fview"
    view.tabIndex = 0
    const canvas = document.createElement("div")
    canvas.className = "thl-ftree"
    top.replaceWith(view)
    canvas.appendChild(top)
    if (couples.length) canvas.appendChild(wed)
    view.appendChild(canvas)
    // Draw each marriage line from card edge to card edge, in canvas units.
    const drawWed = () => {
      if (!couples.length) return
      const c = canvas.getBoundingClientRect()
      couples.forEach(([a, b], i) => {
        const { g, line, drop } = wedParts[i]
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect()
        const hidden = !ra.width || !rb.width
        g.style.display = hidden ? "none" : ""
        if (hidden) return
        const [l, r] = ra.left < rb.left ? [ra, rb] : [rb, ra]
        const x1 = (l.right - c.left) / s, x2 = (r.left - c.left) / s
        const y1 = (l.top - c.top) / s + 52, y2 = (r.top - c.top) / s + 52
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2
        line.setAttribute("d", `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`)
        // The children's list sits under one of the two; draw its drop from the line's middle.
        const kids = [a, b].map((n) => n.closest("li")!.querySelector<HTMLElement>(":scope > ul")).find((u) => u && u.offsetParent)
        drop.style.display = kids ? "" : "none"
        if (kids) {
          // Slide the children over so they sit centred under the couple.
          kids.style.transform = ""
          const k = kids.getBoundingClientRect()
          const kx = (k.left + k.width / 2 - c.left) / s, ky = (k.top - c.top) / s
          kids.style.transform = `translateX(${mx - kx}px)`
          drop.setAttribute("d", `M${mx},${my} V${ky}`)
        }
        g.classList.toggle("lit", a.classList.contains("lit") && b.classList.contains("lit"))
      })
    }
    const tools = document.createElement("div")
    tools.className = "thl-ftools"
    tools.innerHTML = `<button type="button" data-f="in" title="Zoom in">+</button><button type="button" data-f="out" title="Zoom out">−</button><button type="button" data-f="fit" title="Fit the whole tree">⌂</button><button type="button" data-f="full" title="Full screen">⛶</button>`
    view.appendChild(tools)
    const hint = document.createElement("div")
    hint.className = "thl-fhint"
    hint.textContent = "Drag to move · Ctrl + scroll or pinch to zoom · click a person to trace their line"
    view.appendChild(hint)

    // A family tree page opens with the tree filling the window.
    if (document.body.dataset.slug?.endsWith("-Family-Tree")) {
      view.classList.add("page")
      const card = document.createElement("div")
      card.className = "thl-ftitle"
      card.innerHTML = `<a class="thl-fback" href="./Family-Trees">← Family Trees</a><b></b>`
      card.querySelector("b")!.textContent = document.querySelector(".article-title")?.textContent ?? ""
      const callout = content.closest(".callout")!
      const intro = callout.previousElementSibling
      if (intro?.tagName === "P") card.appendChild(intro)
      view.appendChild(card)
      hint.textContent = "Drag to move · scroll or pinch to zoom · click a person to trace their line"
    }

    // Full-window pages: line the view up with the window edges by measuring,
    // whatever the page layout around it.
    const bleed = () => {
      if (!view.classList.contains("page")) return
      view.style.marginLeft = "0px"
      view.style.width = `${document.documentElement.clientWidth}px`
      view.style.marginLeft = `${-view.getBoundingClientRect().left}px`
    }
    let s = 1, x = 0, y = 0
    const apply = () => (canvas.style.transform = `translate(${x}px, ${y}px) scale(${s})`)
    const clampS = (v: number) => Math.min(2.2, Math.max(0.2, v))
    const fit = () => {
      bleed()
      const w = canvas.offsetWidth, h = canvas.offsetHeight
      const vw = view.clientWidth, vh = view.clientHeight
      s = clampS(Math.min(1, (vw - 40) / w, (vh - 70) / h))
      x = (vw - w * s) / 2
      y = Math.max(20, (vh - h * s) / 2)
      apply()
      drawWed()
    }
    const zoomAt = (px: number, py: number, f: number) => {
      const s2 = clampS(s * f)
      x = px - ((px - x) * s2) / s
      y = py - ((py - y) * s2) / s
      s = s2
      apply()
    }
    on(window, "resize", bleed)
    requestAnimationFrame(() => (bleed(), fit()))
    const ro = new ResizeObserver(() => fit())
    ro.observe(view)
    cleanups.push(() => ro.disconnect())

    on(tools, "click", (e: MouseEvent) => {
      const f = (e.target as HTMLElement).closest<HTMLElement>("[data-f]")?.dataset.f
      const r = view.getBoundingClientRect()
      if (f === "in") zoomAt(r.width / 2, r.height / 2, 1.3)
      if (f === "out") zoomAt(r.width / 2, r.height / 2, 1 / 1.3)
      if (f === "fit") fit()
      if (f === "full") {
        if (document.fullscreenElement) document.exitFullscreen()
        else view.requestFullscreen?.().catch(() => view.classList.toggle("full"))
      }
    })
    on(view, "wheel", (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && document.fullscreenElement !== view && !view.classList.contains("page")) return
      e.preventDefault()
      const r = view.getBoundingClientRect()
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.002))
    }, { passive: false })

    // Drag to pan; two fingers to pinch.
    const pts = new Map<number, { x: number; y: number }>()
    let moved = false
    let pinch: { d: number } | null = null
    on(view, "pointerdown", (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest(".thl-ftools, .thl-ftitle") || e.button !== 0) return
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY })
      moved = false
      if (pts.size === 2) {
        const [a, b] = [...pts.values()]
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }
      }
    })
    on(window, "pointermove", (e: PointerEvent) => {
      const prev = pts.get(e.pointerId)
      if (!prev) return
      const cur = { x: e.clientX, y: e.clientY }
      pts.set(e.pointerId, cur)
      if (pinch && pts.size === 2) {
        const [a, b] = [...pts.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        const r = view.getBoundingClientRect()
        zoomAt((a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, d / pinch.d)
        pinch.d = d
        moved = true
        return
      }
      if (!moved && Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y) < 3) return
      if (!moved) {
        moved = true
        view.classList.add("grabbing")
        view.setPointerCapture?.(e.pointerId)
      }
      x += cur.x - prev.x
      y += cur.y - prev.y
      apply()
    })
    const end = (e: PointerEvent) => {
      pts.delete(e.pointerId)
      if (pts.size < 2) pinch = null
      if (!pts.size) view.classList.remove("grabbing")
    }
    on(window, "pointerup", end)
    on(window, "pointercancel", end)
    // A drag must not also click a link.
    on(view, "click", (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
        return
      }
      const target = e.target as HTMLElement
      if (target.closest(".thl-ftools, .thl-ftitle")) return
      const toggle = target.closest(".thl-ftoggle")
      if (toggle) {
        const li = toggle.closest("li")!
        const folded = li.classList.toggle("folded")
        toggle.textContent = folded ? "+" : "−"
        drawWed()
        return
      }
      if (target.closest("a")) return
      // Trace a person's line back to the root.
      const node = target.closest(".thl-fnode")
      canvas.querySelectorAll(".lit").forEach((n) => n.classList.remove("lit"))
      if (!node || node.classList.contains("lit-root")) {
        canvas.classList.remove("tracing")
        drawWed()
        canvas.querySelectorAll(".lit-root").forEach((n) => n.classList.remove("lit-root"))
        return
      }
      canvas.querySelectorAll(".lit-root").forEach((n) => n.classList.remove("lit-root"))
      node.classList.add("lit-root")
      // Walk up to the root; a parent with a spouse brings the spouse's line too.
      const climb = (from: HTMLElement, self: boolean) => {
        let li: HTMLElement | null = from.closest("li")
        let first = true
        while (li && canvas.contains(li)) {
          const n = li.querySelector<HTMLElement>(":scope > .thl-fnode")!
          if (n.classList.contains("lit") && !first) return
          li.classList.add("lit")
          n.classList.add("lit")
          const sp = (n as any).thlSpouse as HTMLElement | undefined
          if (sp && !(first && self) && !sp.classList.contains("lit")) climb(sp, false)
          first = false
          li = li.parentElement?.closest("li") ?? null
        }
      }
      climb(node as HTMLElement, true)
      canvas.classList.add("tracing")
      drawWed()
    }, { capture: true })
  }
})

// Bellflower ARG: the faint flower on the Bellflower Network page opens the hidden Tiller's message.
document.addEventListener("nav", () => {
  const doors = Array.from(document.querySelectorAll<HTMLElement>(".bf-door"))
  if (doors.length === 0) return
  const open = (e: Event) => {
    if (e instanceof KeyboardEvent && e.key !== "Enter") return
    const depth = (document.body.dataset.slug ?? "").split("/").length - 1
    window.location.href = new URL("../".repeat(depth) + "bellflower-tiller.html", window.location.href).toString()
  }
  doors.forEach((d) => { d.addEventListener("click", open); d.addEventListener("keydown", open) })
  window.addCleanup(() => doors.forEach((d) => { d.removeEventListener("click", open); d.removeEventListener("keydown", open) }))
})
