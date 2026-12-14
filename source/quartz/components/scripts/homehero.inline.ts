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
