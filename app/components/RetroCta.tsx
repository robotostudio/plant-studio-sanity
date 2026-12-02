import ResolvedLink from '@/app/components/ResolvedLink'
import type {ExtractPageBuilderType} from '@/sanity/lib/types'

type RetroCtaProps = {
  block: ExtractPageBuilderType<'retroCta'>
  index: number
  pageId: string
  pageType: string
}

/**
 * Page builder block: a call to action styled like a slide from a 2003
 * presentation. WordArt heading, bullets that fly in as the slide scrolls in,
 * and the classic date / footer / slide number strip.
 */
export default function RetroCta({block, index}: RetroCtaProps) {
  const {heading, subheading, bullets = [], button, footer} = block
  const items = (bullets ?? []).filter(Boolean)

  return (
    <section className="py-12 sm:py-20">
      <div className="container">
        <div
          className="relative mx-auto max-w-5xl aspect-auto md:aspect-[4/3] lg:aspect-[16/10] overflow-hidden border-4 border-[#c0c0c0] shadow-[8px_8px_0_#000] text-white"
          style={{
            fontFamily: "Tahoma, Verdana, 'Trebuchet MS', sans-serif",
            background:
              'radial-gradient(ellipse at 20% 10%, #3a7bd5 0%, #1a3d8f 45%, #0a1a4f 100%)',
          }}
        >
          {/* Swooshy template stripe */}
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 w-[28rem] h-[28rem] rounded-full opacity-40"
            style={{background: 'radial-gradient(circle, #9fd3ff 0%, transparent 65%)'}}
          />
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[22%] h-1.5"
            style={{background: 'linear-gradient(90deg, #ffd700, #ff8c00, transparent)'}}
          />

          <div className="relative flex h-full flex-col px-6 pt-8 pb-16 sm:px-12 sm:pt-10">
            <h2
              className="retro-wordart text-center text-4xl leading-tight sm:text-5xl lg:text-6xl"
              style={{fontFamily: "Impact, 'Arial Black', sans-serif", fontWeight: 400}}
            >
              {heading}
            </h2>
            {subheading && (
              <p className="mt-6 text-center text-lg italic text-[#ffff99] sm:text-2xl">
                {subheading}
              </p>
            )}

            {items.length > 0 && (
              <ul className="mt-8 space-y-3 text-lg sm:text-2xl">
                {items.map((item, i) => (
                  <li
                    key={`${item}-${i}`}
                    className="retro-fly-in flex items-start gap-3"
                    style={{animationRange: `entry 0% entry ${50 + i * 10}%`}}
                  >
                    <span aria-hidden="true" className="mt-2 inline-block w-3.5 h-3.5 shrink-0 bg-[#ffd700] border border-[#b8860b] sm:mt-3" />
                    <span className="[text-shadow:2px_2px_0_#000]">{item}</span>
                  </li>
                ))}
              </ul>
            )}

            {button?.buttonText && button?.link && (
              <div className="mt-10 flex justify-center">
                <ResolvedLink
                  link={button.link}
                  className="inline-block px-6 py-3 text-base font-bold text-black sm:text-lg border-2 border-t-white border-l-white border-r-[#404040] border-b-[#404040] bg-[#d4d0c8] hover:bg-[#e8e4dc] active:border-t-[#404040] active:border-l-[#404040] active:border-r-white active:border-b-white"
                >
                  {button.buttonText}
                </ResolvedLink>
              </div>
            )}
          </div>

          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-4 bg-black/30 px-4 py-2 text-xs text-white/80 sm:px-8 sm:text-sm">
            <span>12/2/2003</span>
            {footer && <span className="truncate text-center">{footer}</span>}
            <span>Slide {index + 1}</span>
          </div>
        </div>
      </div>
    </section>
  )
}
