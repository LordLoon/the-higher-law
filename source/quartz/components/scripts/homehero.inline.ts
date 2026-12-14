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
