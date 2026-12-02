import ResolvedLink from '@/app/components/ResolvedLink'
import type {ExtractPageBuilderType} from '@/sanity/lib/types'

/**
 * Page builder block: a call to action styled like a slide from a 2003 office
 * presentation. Gradient backdrop, WordArt title, bevelled button, the lot.
 */
export default function RetroCta({
  block,
  index,
}: {
  block: ExtractPageBuilderType<'retroCta'>
  index: number
}) {
  const {heading, subheading, bullets, button, footer} = block

  return (
    <section className="container py-12 sm:py-20">
      <div
        className="relative mx-auto max-w-5xl aspect-auto md:aspect-[4/3] lg:aspect-[16/10] overflow-hidden border-4 border-[#000080] shadow-[8px_8px_0_#808080]"
        style={{
          fontFamily: '"Comic Sans MS", "Comic Sans", "Chalkboard SE", "Marker Felt", cursive',
          background:
            'linear-gradient(160deg, #001a66 0%, #0033cc 45%, #3399ff 75%, #ccffff 100%)',
        }}
      >
        {/* Slide-show title bar */}
        <div className="flex items-center justify-between bg-gradient-to-r from-[#000080] to-[#1084d0] px-3 py-1 text-white text-sm font-sans font-bold">
          <span>Slide Show - [Roboto_Pitch_FINAL_v7_reallyfinal.ppt]</span>
          <span aria-hidden="true" className="flex gap-1">
            {['_', '□', '×'].map((c) => (
              <span
                key={c}
                className="inline-flex size-5 items-center justify-center bg-[#c0c0c0] text-black border-t border-l border-white border-b-2 border-r-2 border-b-gray-700 border-r-gray-700 text-xs leading-none"
              >
                {c}
              </span>
            ))}
          </span>
        </div>

        <div className="relative px-6 py-10 sm:px-12 sm:py-12 flex flex-col gap-6">
          {heading && (
            <h2
              className="text-4xl sm:text-5xl lg:text-6xl font-black italic text-center leading-tight -rotate-2"
              style={{
                color: '#ffff00',
                WebkitTextStroke: '2px #cc0000',
                textShadow: '4px 4px 0 #cc0000, 8px 8px 0 rgba(0,0,0,0.35)',
              }}
            >
              {heading}
            </h2>
          )}
          {subheading && (
            <p className="text-center text-xl sm:text-2xl text-white [text-shadow:2px_2px_0_#000080]">
              {subheading}
            </p>
          )}

          {bullets && bullets.length > 0 && (
            <ul className="mx-auto max-w-2xl space-y-3 text-lg sm:text-2xl text-white">
              {bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-3 [text-shadow:2px_2px_0_#000080]">
                  <span aria-hidden="true" className="text-[#ffcc00] shrink-0">
                    ➤
                  </span>
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}

          {button?.buttonText && button?.link && (
            <div className="flex justify-center pt-2">
              <ResolvedLink
                link={button.link}
                className="font-sans font-bold text-black text-base sm:text-lg px-8 py-3 bg-[#c0c0c0] border-t-2 border-l-2 border-white border-b-4 border-r-4 border-b-gray-800 border-r-gray-800 active:border-t-4 active:border-l-4 active:border-b-2 active:border-r-2 active:border-t-gray-800 active:border-l-gray-800 active:border-b-white active:border-r-white hover:bg-[#d4d0c8] focus-visible:outline-2 focus-visible:outline-dotted focus-visible:outline-black"
              >
                {button.buttonText}
              </ResolvedLink>
            </div>
          )}
        </div>

        <div className="md:absolute md:bottom-0 md:inset-x-0 flex items-center justify-between gap-4 px-6 py-3 text-xs sm:text-sm text-white/90 border-t border-white/30 bg-black/20">
          <span>{footer}</span>
          <span className="font-mono">{index + 1}</span>
        </div>
      </div>
    </section>
  )
}
