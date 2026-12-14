import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import style from "./styles/footer.scss"
import { version } from "../../package.json"
import { i18n } from "../i18n"

interface Options {
  links: Record<string, string>
}

export default ((opts?: Options) => {
  const Footer: QuartzComponent = ({ displayClass, cfg }: QuartzComponentProps) => {
    const year = new Date().getFullYear()
    const links = opts?.links ?? []
    return (
      <footer class={`${displayClass ?? ""}`}>
        <p>
          {i18n(cfg.locale).components.footer.createdWith}{" "}
          <a href="https://quartz.jzhao.xyz/">Quartz v{version}</a> © {year}
        </p>
        <ul>
          {Object.entries(links).map(([text, link]) => (
            <li>
              <a href={link}>{text}</a>
            </li>
          ))}
        </ul>
        <p class="cup-notice">
          This website uses trademarks and/or copyrights owned by Paizo Inc., used under Paizo's
          Community Use Policy (<a href="https://paizo.com/licenses/communityuse">paizo.com/licenses/communityuse</a>).
          We are expressly prohibited from charging you to use or access this content. This website is
          not published, endorsed, or specifically approved by Paizo. For more information about
          Paizo Inc. and Paizo products, visit <a href="https://paizo.com">paizo.com</a>. Some lore is
          adapted from <a href="https://pathfinderwiki.com">PathfinderWiki</a>.
        </p>
      </footer>
    )
  }

  Footer.css = style
  return Footer
}) satisfies QuartzComponentConstructor
