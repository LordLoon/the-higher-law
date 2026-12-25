import { Element, Root } from "hast"
import { toString } from "hast-util-to-string"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
// @ts-ignore
import script from "./scripts/homehero.inline"
// @ts-ignore
import webScript from "./scripts/web.inline"

interface Options {
  /** slug of the note whose bullet list supplies the quotes */
  quotesSlug: string
  /** seconds each quote stays on screen */
  intervalSeconds: number
  artPath: string
  /** "board": the Lamplighters' notice board. "painting": the original painted hero. */
  variant: "board" | "painting"
}

const defaultOptions: Options = {
  quotesSlug: "Misc/Homepage-Quotes",
  intervalSeconds: 10,
  artPath: "./assets/art/erasure-desolation.jpg",
  variant: "board",
}

interface Quote {
  text: string
  cite?: string
  href?: string
}

// The last link in a bullet, made relative to the site root (the home page).
function lastHref(node: Element): string | undefined {
  let found: string | undefined
  const walk = (n: Element) => {
    if (n.tagName === "a" && typeof n.properties?.href === "string") found = n.properties.href
    for (const c of n.children ?? []) if (c.type === "element") walk(c as Element)
  }
  walk(node)
  return found?.replace(/^(\.\.\/)+/, "./")
}

// Collect every top-level bullet in the quotes note. "Quote text -- Who said it" splits off a citation.
function extractQuotes(tree: Root | undefined): Quote[] {
  if (!tree) return []
  const quotes: Quote[] = []
  for (const node of tree.children) {
    if (node.type !== "element" || (node.tagName !== "ul" && node.tagName !== "ol")) continue
    for (const li of node.children) {
      if (li.type !== "element" || (li as Element).tagName !== "li") continue
      const raw = toString(li).trim()
      if (!raw) continue
      const [text, cite] = raw.split(/\s+(?:--|—)\s+/, 2)
      quotes.push({ text: text.replace(/^["“]|["”]$/g, ""), cite, href: cite ? lastHref(li as Element) : undefined })
    }
  }
  return quotes
}

export default ((userOpts?: Partial<Options>) => {
  const opts = { ...defaultOptions, ...userOpts }

  const HomeHero: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    if (fileData.slug !== "index") return null

    const source = allFiles.find((f) => f.slug === opts.quotesSlug)
    const quotes = extractQuotes(source?.htmlAst as Root | undefined)
    if (quotes.length === 0) {
      quotes.push({ text: "Add quotes as bullet points in Misc/Homepage Quotes." })
    }

    const carousel = (
        <div
          class="thl-carousel"
          data-interval={String(opts.intervalSeconds * 1000)}
          aria-roledescription="carousel"
          aria-label="Quotes"
        >
          <button class="thl-arrow thl-prev" type="button" aria-label="Previous quote">
            ‹
          </button>
          <div class="thl-slides" aria-live="polite">
            {quotes.map((q, i) => (
              <blockquote class={i === 0 ? "thl-slide active" : "thl-slide"} aria-hidden={i !== 0}>
                <p>{q.text}</p>
                {q.cite && <cite>{q.href ? <a href={q.href}>{q.cite}</a> : q.cite}</cite>}
              </blockquote>
            ))}
          </div>
          <button class="thl-arrow thl-next" type="button" aria-label="Next quote">
            ›
          </button>
          <div class="thl-dots">
            {quotes.map((_, i) => (
              <button
                class={i === 0 ? "thl-dot active" : "thl-dot"}
                type="button"
                data-index={String(i)}
                aria-label={`Quote ${i + 1}`}
              />
            ))}
          </div>
        </div>
    )

    if (opts.variant === "board") {
      return (
        <div class="thl-board-intro">
          <div class="thl-intro-veil" aria-hidden="true" />
          <div class="thl-fly-lantern" aria-hidden="true">
            <span class="thl-flame" />
          </div>
          {/* moved under the board by the page script */}
          <div class="thl-carousel-src">{carousel}</div>
        </div>
      )
    }

    return (
      <div class="thl-hero">
        <div
          class="thl-hero-art"
          aria-hidden="true"
          style={`--thl-art: url("${opts.artPath}")`}
        />
        <canvas class="thl-embers" aria-hidden="true" />
        <div class="thl-veil" aria-hidden="true" />
        <svg
          class="thl-sigil"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="32" cy="9" r="3" />
          <path d="M32 12v42" />
          <path d="M22 54h20" />
          <path d="M12 18h40" />
          <path d="M12 18l-7 16h14z" />
          <path d="M52 18l-7 16h14z" />
          <path d="M5 34a7 4 0 0 0 14 0" />
          <path d="M45 34a7 4 0 0 0 14 0" />
        </svg>
        <p class="thl-kicker">A Pathfinder Second Edition Campaign</p>
        <h1 class="thl-title">The Higher Law</h1>
        {carousel}
        <div class="thl-actions">
          <a class="thl-btn primary" href="./01-Campaign/Player-Introduction">
            Player Introduction
          </a>
          <a class="thl-btn" href="./00-Home/The-Lamplighter's-Purpose">
            The Lamplighter's Purpose
          </a>
          <a class="thl-btn" href="./01-Campaign/Player-Introduction#character-creation">
            Make a Character
          </a>
          <button class="thl-btn thl-random" type="button" title="Open a random page of lore">
            <svg aria-hidden="true" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2 21 7v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/><circle cx="12" cy="7" r="1" fill="currentColor"/><circle cx="7.5" cy="13.5" r="1" fill="currentColor"/><circle cx="16.5" cy="13.5" r="1" fill="currentColor"/></svg>
            Random Lore
          </button>
        </div>
      </div>
    )
  }

  HomeHero.afterDOMLoaded = script + "\n;(function(){" + webScript + "\n})();"
  return HomeHero
}) satisfies QuartzComponentConstructor
