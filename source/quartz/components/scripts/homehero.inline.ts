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
// Your Journey So Far: builds an interactive map and timeline from the
// two markdown tables on the page ("Places on the map", "The journey"),
// so the journey is extended by editing the tables in Obsidian.
// ---------------------------------------------------------------------
document.addEventListener("nav", () => {
  const host = document.querySelector<HTMLElement>("[data-journey]")
  if (!host) return
  const article = host.closest("article") ?? document.body
  const SVGNS = "http://www.w3.org/2000/svg"

  const tableAfter = (id: string): { head: HTMLElement; nodes: HTMLElement[]; table: HTMLTableElement } | null => {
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

  const placesT = tableAfter("places-on-the-map")
  const eventsT = tableAfter("the-journey")
  if (!placesT || !eventsT) return

  type Place = { name: string; x: number; y: number; link: string }
  const places = new Map<string, Place>()
  for (const c of rows(placesT.table)) {
    if (c.length < 3) continue
    const name = c[0].textContent!.trim()
    places.set(name.toLowerCase(), {
      name,
      x: Number(c[1].textContent),
      y: Number(c[2].textContent),
      link: c[3]?.innerHTML ?? "",
    })
  }
  type Ev = { i: number; date: string; text: string; place: string; who: string; links: string }
  const events: Ev[] = rows(eventsT.table)
    .filter((c) => c.length >= 4)
    .map((c, i) => ({
      i,
      date: c[0].textContent!.trim(),
      text: c[1].textContent!.trim(),
      place: c[2].textContent!.trim(),
      who: c[3].textContent!.trim(),
      links: c[4]?.innerHTML ?? "",
    }))

  // Hide the raw tables behind a toggle; they stay the source of truth.
  const data = [...placesT.nodes, ...eventsT.nodes]
  data.forEach((n) => n.classList.add("thl-journey-data"))

  const palette = ["#c0472f", "#3d7ca8", "#7a9a3d", "#9c5fb8", "#2f9c8c"]
  const partyColor = "#e0a64e"
  const people = Array.from(new Set(events.map((e) => e.who).filter((w) => w.toLowerCase() !== "party")))
  const colorOf = (w: string) => (w.toLowerCase() === "party" ? partyColor : palette[people.indexOf(w) % palette.length])

  host.innerHTML = ""
  const frame = document.createElement("div")
  frame.className = "thl-journey-frame"
  const svg = document.createElementNS(SVGNS, "svg")
  svg.setAttribute("viewBox", "0 0 1000 700")
  svg.setAttribute("role", "img")
  svg.setAttribute("aria-label", "Map of the party's journey")
  const img = document.createElementNS(SVGNS, "image")
  img.setAttribute("href", host.dataset.map ?? "")
  img.setAttribute("width", "1000")
  img.setAttribute("height", "700")
  svg.appendChild(img)

  // Trails: each character's events plus the party's, in order.
  const trails = [...people, "Party"]
  for (const w of trails) {
    const seq = events
      .filter((e) => e.who === w || e.who.toLowerCase() === "party")
      .map((e) => places.get(e.place.toLowerCase()))
      .filter((p): p is Place => !!p)
      .filter((p, k, a) => k === 0 || a[k - 1] !== p)
    if (w === "Party" && seq.length < 2) continue
    if (seq.length < 2) continue
    let d = `M${seq[0].x} ${seq[0].y}`
    for (let k = 1; k < seq.length; k++) {
      const a = seq[k - 1], b = seq[k]
      const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18
      const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.18
      d += ` Q${mx} ${my} ${b.x} ${b.y}`
    }
    const path = document.createElementNS(SVGNS, "path")
    path.setAttribute("d", d)
    path.setAttribute("class", "thl-trail")
    path.setAttribute("stroke", colorOf(w))
    path.dataset.who = w
    svg.appendChild(path)
  }

  // Markers, one per place with events.
  const byPlace = new Map<string, Ev[]>()
  events.forEach((e) => {
    const k = e.place.toLowerCase()
    if (!byPlace.has(k)) byPlace.set(k, [])
    byPlace.get(k)!.push(e)
  })
  const markers = new Map<string, SVGGElement>()
  for (const [k, evs] of byPlace) {
    const p = places.get(k)
    if (!p) continue
    const g = document.createElementNS(SVGNS, "g") as SVGGElement
    g.setAttribute("class", "thl-marker")
    g.setAttribute("transform", `translate(${p.x} ${p.y})`)
    g.setAttribute("tabindex", "0")
    const party = evs.some((e) => e.who.toLowerCase() === "party")
    const ring = document.createElementNS(SVGNS, "circle")
    ring.setAttribute("r", party ? "16" : "12")
    ring.setAttribute("class", "thl-marker-ring")
    ring.setAttribute("stroke", colorOf(evs[evs.length - 1].who))
    const dot = document.createElementNS(SVGNS, "circle")
    dot.setAttribute("r", party ? "11" : "8")
    dot.setAttribute("fill", colorOf(evs[evs.length - 1].who))
    const num = document.createElementNS(SVGNS, "text")
    num.setAttribute("text-anchor", "middle")
    num.setAttribute("dy", "4")
    num.setAttribute("class", "thl-marker-num")
    num.textContent = evs.map((e) => e.i + 1).join(",")
    const label = document.createElementNS(SVGNS, "text")
    label.setAttribute("text-anchor", "middle")
    label.setAttribute("y", party ? "32" : "27")
    label.setAttribute("class", "thl-marker-label")
    label.textContent = p.name
    g.append(ring, dot, num, label)
    g.addEventListener("click", () => select(k))
    g.addEventListener("keydown", (ev) => {
      if ((ev as KeyboardEvent).key === "Enter") select(k)
    })
    svg.appendChild(g)
    markers.set(k, g)
  }
  frame.appendChild(svg)

  const legend = document.createElement("div")
  legend.className = "thl-journey-legend"
  legend.innerHTML = trails
    .map((w) => `<span><i style="background:${colorOf(w)}"></i>${w === "Party" ? "The party" : w}</span>`)
    .join("")
  const panel = document.createElement("div")
  panel.className = "thl-journey-panel"

  const tl = document.createElement("ol")
  tl.className = "thl-tl"
  const cards = events.map((e) => {
    const li = document.createElement("li")
    li.className = "thl-tl-item"
    li.style.setProperty("--who", colorOf(e.who))
    li.innerHTML = `<span class="thl-tl-num">${e.i + 1}</span><span class="thl-tl-date">${e.date}</span><span class="thl-tl-text">${e.text}</span><span class="thl-tl-who">${e.who}</span>${e.links ? `<span class="thl-tl-links">${e.links}</span>` : ""}`
    li.addEventListener("click", (ev) => {
      if ((ev.target as HTMLElement).closest("a")) return
      select(e.place.toLowerCase())
    })
    tl.appendChild(li)
    return li
  })

  function select(k: string) {
    markers.forEach((g, key) => g.classList.toggle("active", key === k))
    cards.forEach((c, n) => c.classList.toggle("active", events[n].place.toLowerCase() === k))
    const p = places.get(k)
    const evs = byPlace.get(k) ?? []
    panel.innerHTML = `<div class="thl-panel-place">${p?.link || p?.name || ""}</div>` +
      evs.map((e) => `<div class="thl-panel-ev"><b>${e.date}</b> · ${e.text}${e.links ? ` <span class="thl-tl-links">${e.links}</span>` : ""}</div>`).join("")
    cards.find((c) => c.classList.contains("active"))?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" })
  }

  const toggle = document.createElement("button")
  toggle.type = "button"
  toggle.className = "thl-btn thl-journey-toggle"
  toggle.textContent = "Show the record"
  const onToggle = () => {
    const shown = article.classList.toggle("thl-journey-show-data")
    toggle.textContent = shown ? "Hide the record" : "Show the record"
  }
  toggle.addEventListener("click", onToggle)

  const tlHead = document.createElement("h2")
  tlHead.className = "thl-tl-head"
  tlHead.textContent = "Timeline"
  host.append(frame, legend, panel, tlHead, tl, toggle)
  const last = events[events.length - 1]
  if (last) select(last.place.toLowerCase())
  window.addCleanup(() => toggle.removeEventListener("click", onToggle))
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

// All Pages: every published page from the content index, grouped by
// top folder and subfolder, with a filter box.
document.addEventListener("nav", async () => {
  const host = document.querySelector<HTMLElement>("[data-thl-all-pages]")
  if (!host) return
  const depth = (document.body.dataset.slug ?? "").split("/").length - 1
  const root = depth > 0 ? "../".repeat(depth) : "./"
  const data = (await fetchData) as Record<string, { title: string }>
  const pretty = (s: string) => s.replace(/^\d+-/, "").replace(/-/g, " ")
  const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

  type Entry = { slug: string; title: string; sub: string }
  const groups = new Map<string, Entry[]>()
  let total = 0
  for (const [slug, d] of Object.entries(data)) {
    if (slug === "index" || slug.endsWith("/index") || /^(tags|Misc|templates)\//.test(slug) || slug === "404") continue
    const parts = slug.split("/")
    const top = parts.length > 1 ? parts[0] : "Other"
    const sub = parts.length > 2 ? parts.slice(1, -1).join(" / ") : ""
    if (!groups.has(top)) groups.set(top, [])
    groups.get(top)!.push({ slug, title: d.title, sub })
    total++
  }
  const tops = [...groups.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
  const html = tops
    .map((top) => {
      const items = groups.get(top)!.sort((a, b) => a.sub.localeCompare(b.sub) || a.title.localeCompare(b.title))
      const subs = new Map<string, Entry[]>()
      for (const e of items) {
        if (!subs.has(e.sub)) subs.set(e.sub, [])
        subs.get(e.sub)!.push(e)
      }
      const body = [...subs.entries()]
        .map(([sub, es]) =>
          (sub ? `<h4>${esc(pretty(sub.split(" / ").map(pretty).join(" / ")))}</h4>` : "") +
          `<ul>${es.map((e) => `<li data-t="${esc(e.title.toLowerCase())}"><a href="${root}${e.slug}">${esc(e.title)}</a></li>`).join("")}</ul>`,
        )
        .join("")
      const href = top === "Other" ? "" : ` href="${root}${top}/"`
      return `<section class="thl-all-group"><h3><a${href}>${esc(pretty(top))}</a> <span>${items.length}</span></h3>${body}</section>`
    })
    .join("")
  host.innerHTML = `<input class="thl-all-filter" type="search" placeholder="Filter ${total} pages…" aria-label="Filter pages"/><div class="thl-all-groups">${html}</div>`
  const input = host.querySelector<HTMLInputElement>(".thl-all-filter")!
  const onInput = () => {
    const q = input.value.trim().toLowerCase()
    host.querySelectorAll<HTMLElement>("li[data-t]").forEach((li) => (li.hidden = !!q && !li.dataset.t!.includes(q)))
    host.querySelectorAll<HTMLElement>("h4").forEach((h) => {
      const ul = h.nextElementSibling as HTMLElement
      h.hidden = ul.querySelectorAll("li:not([hidden])").length === 0
    })
    host.querySelectorAll<HTMLElement>(".thl-all-group").forEach((g) => (g.hidden = g.querySelectorAll("li:not([hidden])").length === 0))
  }
  input.addEventListener("input", onInput)
  window.addCleanup(() => input.removeEventListener("input", onInput))
})
