import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Quartz 4.0 Configuration
 *
 * See https://quartz.jzhao.xyz/configuration for more information.
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "The Higher Law",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: {
      provider: "plausible",
    },
    locale: "en-US",
    baseUrl: "lordloon.github.io/the-higher-law",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "created",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Marcellus SC",
        body: "Libre Caslon Text",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#f2e9d8",
          lightgray: "#ddcfb4",
          gray: "#9a8769",
          darkgray: "#3a2f26",
          dark: "#1c1510",
          secondary: "#7e1d16",
          tertiary: "#9b722c",
          highlight: "rgba(155, 114, 44, 0.11)",
          textHighlight: "#e3b85a77",
        },
        darkMode: {
          light: "#110e0c",
          lightgray: "#2b231e",
          gray: "#7d6e60",
          darkgray: "#d9cdbd",
          dark: "#f3e8d6",
          secondary: "#e0a64e",
          tertiary: "#c0472f",
          highlight: "rgba(224, 166, 78, 0.08)",
          textHighlight: "#b3610288",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
