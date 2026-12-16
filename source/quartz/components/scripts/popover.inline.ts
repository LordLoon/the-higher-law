import { computePosition, flip, inline, shift } from "@floating-ui/dom"
import { normalizeRelativeURLs } from "../../util/path"

const p = new DOMParser()
// Popovers live in one layer on <body> (not inside the link), so no parent's
// transform, clip-path, overflow or z-index can hide or clip them.
const cache = new Map<string, HTMLElement>()
let current: HTMLElement | null = null
let hideTimer: number | undefined

function hideNow() {
  window.clearTimeout(hideTimer)
  current?.classList.remove("active")
  current?.remove()
  current = null
}
function hideSoon() {
  window.clearTimeout(hideTimer)
  hideTimer = window.setTimeout(hideNow, 150)
}

async function buildPopover(targetUrl: URL): Promise<HTMLElement | null> {
  const key = targetUrl.toString()
  if (cache.has(key)) return cache.get(key)!
  const response = await fetch(key).catch((err) => {
    console.error(err)
  })
  if (!response) return null
  const [contentType] = response.headers.get("Content-Type")!.split(";")
  const [contentTypeCategory, typeInfo] = contentType.split("/")

  const popoverElement = document.createElement("div")
  popoverElement.classList.add("popover")
  const popoverInner = document.createElement("div")
  popoverInner.classList.add("popover-inner")
  popoverElement.appendChild(popoverInner)
  popoverInner.dataset.contentType = contentType ?? undefined

  switch (contentTypeCategory) {
    case "image":
      const img = document.createElement("img")
      img.src = key
      img.alt = targetUrl.pathname
      popoverInner.appendChild(img)
      break
    case "application":
      if (typeInfo === "pdf") {
        const pdf = document.createElement("iframe")
        pdf.src = key
        popoverInner.appendChild(pdf)
      }
      break
    default:
      const contents = await response.text()
      const html = p.parseFromString(contents, "text/html")
      normalizeRelativeURLs(html, targetUrl)
      const elts = [...html.getElementsByClassName("popover-hint")]
      if (elts.length === 0) return null
      elts.forEach((elt) => popoverInner.appendChild(elt))
  }

  popoverElement.addEventListener("mouseenter", () => window.clearTimeout(hideTimer))
  popoverElement.addEventListener("mouseleave", hideSoon)
  cache.set(key, popoverElement)
  return popoverElement
}

async function mouseEnterHandler(
  this: HTMLAnchorElement,
  { clientX, clientY }: { clientX: number; clientY: number },
) {
  const link = this
  if (link.dataset.noPopover === "true") return
  window.clearTimeout(hideTimer)

  const targetUrl = new URL(link.href)
  const hash = decodeURIComponent(targetUrl.hash)
  targetUrl.hash = ""
  targetUrl.search = ""

  const popoverElement = await buildPopover(targetUrl)
  if (!popoverElement || !link.matches(":hover")) return

  if (current && current !== popoverElement) hideNow()
  current = popoverElement
  document.body.appendChild(popoverElement)

  const { x, y } = await computePosition(link, popoverElement, {
    strategy: "fixed",
    middleware: [inline({ x: clientX, y: clientY }), shift(), flip()],
  })
  Object.assign(popoverElement.style, { left: `${x}px`, top: `${y}px` })
  popoverElement.classList.add("active")

  if (hash !== "") {
    const inner = popoverElement.querySelector(".popover-inner") as HTMLElement
    const heading = inner.querySelector(hash) as HTMLElement | null
    if (heading) inner.scroll({ top: heading.offsetTop - 12, behavior: "instant" })
  }
}

document.addEventListener("nav", () => {
  hideNow()
  const links = [...document.getElementsByClassName("internal")] as HTMLAnchorElement[]
  for (const link of links) {
    link.addEventListener("mouseenter", mouseEnterHandler)
    link.addEventListener("mouseleave", hideSoon)
    window.addCleanup(() => {
      link.removeEventListener("mouseenter", mouseEnterHandler)
      link.removeEventListener("mouseleave", hideSoon)
    })
  }
})
