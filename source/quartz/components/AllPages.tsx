import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { FullSlug, resolveRelative } from "../util/path"

// Every published page, grouped by folder. Built when the site is built, so
// it needs no script to show and drafts are never included.
interface Options {
  /** slug of the page that shows the list */
  slug: string
}

const pretty = (s: string) => s.replace(/^\d+-/, "").replace(/-/g, " ")

export default ((opts?: Partial<Options>) => {
  const slug = opts?.slug ?? "00-Home/All-Pages"

  const AllPages: QuartzComponent = ({ fileData, allFiles }: QuartzComponentProps) => {
    if (fileData.slug !== slug) return null
    const here = fileData.slug as FullSlug
    type Entry = { slug: FullSlug; title: string; sub: string }
    const groups = new Map<string, Entry[]>()
    for (const f of allFiles) {
      const s = f.slug as string | undefined
      if (!s || s === "index" || s.endsWith("/index") || s === "404") continue
      if (/^(tags|Misc|templates)\//.test(s)) continue
      const parts = s.split("/")
      const top = parts.length > 1 ? parts[0] : "Other"
      const sub = parts.length > 2 ? parts.slice(1, -1).map(pretty).join(" / ") : ""
      if (!groups.has(top)) groups.set(top, [])
      groups.get(top)!.push({ slug: s as FullSlug, title: (f.frontmatter?.title as string) ?? pretty(parts[parts.length - 1]), sub })
    }
    const tops = [...groups.keys()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    const total = [...groups.values()].reduce((n, g) => n + g.length, 0)

    return (
      <div class="thl-all">
        <input class="thl-all-filter" type="search" placeholder={`Filter ${total} pages…`} aria-label="Filter pages" />
        <div class="thl-all-groups">
          {tops.map((top) => {
            const items = groups.get(top)!.sort((a, b) => a.sub.localeCompare(b.sub) || a.title.localeCompare(b.title))
            const subs = new Map<string, Entry[]>()
            for (const e of items) {
              if (!subs.has(e.sub)) subs.set(e.sub, [])
              subs.get(e.sub)!.push(e)
            }
            return (
              <section class="thl-all-group">
                <h3>
                  {top === "Other" ? (
                    "Other"
                  ) : (
                    <a href={resolveRelative(here, (top + "/index") as FullSlug)}>{pretty(top)}</a>
                  )}{" "}
                  <span>{items.length}</span>
                </h3>
                {[...subs.entries()].map(([sub, es]) => (
                  <>
                    {sub && <h4>{sub}</h4>}
                    <ul>
                      {es.map((e) => (
                        <li data-t={e.title.toLowerCase()}>
                          <a href={resolveRelative(here, e.slug)} class="internal">
                            {e.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                ))}
              </section>
            )
          })}
        </div>
      </div>
    )
  }

  AllPages.afterDOMLoaded = `
document.addEventListener("nav", () => {
  const host = document.querySelector(".thl-all")
  if (!host) return
  const input = host.querySelector(".thl-all-filter")
  const onInput = () => {
    const q = input.value.trim().toLowerCase()
    host.querySelectorAll("li[data-t]").forEach((li) => (li.hidden = !!q && !li.dataset.t.includes(q)))
    host.querySelectorAll("h4").forEach((h) => {
      const ul = h.nextElementSibling
      h.hidden = ul.querySelectorAll("li:not([hidden])").length === 0
    })
    host.querySelectorAll(".thl-all-group").forEach((g) => (g.hidden = g.querySelectorAll("li:not([hidden])").length === 0))
  }
  input.addEventListener("input", onInput)
  if (window.addCleanup) window.addCleanup(() => input.removeEventListener("input", onInput))
})
`
  return AllPages
}) satisfies QuartzComponentConstructor
