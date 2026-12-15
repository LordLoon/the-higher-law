import { PageLayout, SharedLayout } from "./quartz/cfg"
import * as Component from "./quartz/components"

// components shared across all pages
export const sharedPageComponents: SharedLayout = {
  head: Component.Head(),
  header: [],
  // the full page list, shown only on 00 Home/All Pages
  afterBody: [Component.AllPages()],
  footer: Component.Footer({
    links: {
      "Source on GitHub": "https://github.com/LordLoon/the-higher-law",
    },
  }),
}

// components for pages that display a single page (e.g. a single note)
export const defaultContentPageLayout: PageLayout = {
  beforeBody: [
    // renders only on the home page; quotes come from content/Misc/Homepage Quotes.md
    Component.HomeHero({ quotesSlug: "Misc/Homepage-Quotes", intervalSeconds: 10 }),
    Component.Breadcrumbs(),
    Component.ArticleTitle(),
    Component.ContentMeta(),
    Component.TagList(),
  ],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Search(),
    Component.Darkmode(),
    Component.DesktopOnly(Component.Explorer({
      // keep the numbered folders (00 Home, 01 Campaign...) in number order while showing their titles
      sortFn: (a, b) => {
        if ((!a.file && !b.file) || (a.file && b.file)) {
          return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
        }
        return a.file && !b.file ? 1 : -1
      },
    })),
  ],
  right: [
    Component.Graph(),
    Component.DesktopOnly(Component.TableOfContents()),
    Component.Backlinks(),
  ],
}

// components for pages that display lists of pages  (e.g. tags or folders)
export const defaultListPageLayout: PageLayout = {
  beforeBody: [Component.Breadcrumbs(), Component.ArticleTitle(), Component.ContentMeta()],
  left: [
    Component.PageTitle(),
    Component.MobileOnly(Component.Spacer()),
    Component.Search(),
    Component.Darkmode(),
    Component.DesktopOnly(Component.Explorer({
      // keep the numbered folders (00 Home, 01 Campaign...) in number order while showing their titles
      sortFn: (a, b) => {
        if ((!a.file && !b.file) || (a.file && b.file)) {
          return a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
        }
        return a.file && !b.file ? 1 : -1
      },
    })),
  ],
  right: [],
}
