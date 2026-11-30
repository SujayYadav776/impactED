import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { WRITING_PROMPTS } from './GuidedWritingPage';

const THEMES = [
  { bg: '#12382c', fg: '#eaf6df', panel: 'rgba(255,255,255,0.08)', mark: '#c8f169', btnBg: '#c8f169', btnFg: '#12382c' },
  { bg: '#2740d8', fg: '#f1f3ff', panel: 'rgba(255,255,255,0.12)', mark: '#ffd84d', btnBg: '#ffd84d', btnFg: '#161a4a' },
  { bg: '#ffd23f', fg: '#1d1a0a', panel: 'rgba(0,0,0,0.08)', mark: '#1d1a0a', btnBg: '#1d1a0a', btnFg: '#ffd23f' },
  { bg: '#4a1a5c', fg: '#fbeaff', panel: 'rgba(255,255,255,0.1)', mark: '#ff9bd2', btnBg: '#ff9bd2', btnFg: '#3a0f4a' },
  { bg: '#bfe3ff', fg: '#0b2236', panel: 'rgba(11,34,54,0.08)', mark: '#2740d8', btnBg: '#0b2236', btnFg: '#bfe3ff' },
  { bg: '#ff5a45', fg: '#2b0a04', panel: 'rgba(43,10,4,0.1)', mark: '#2b0a04', btnBg: '#2b0a04', btnFg: '#ffe9e4' },
  { bg: '#b9f0d2', fg: '#06281a', panel: 'rgba(6,40,26,0.09)', mark: '#0e7a4a', btnBg: '#06281a', btnFg: '#b9f0d2' },
  { bg: '#17171c', fg: '#f3f3f5', panel: 'rgba(255,255,255,0.07)', mark: '#7cf0ff', btnBg: '#7cf0ff', btnFg: '#0a2a2f' },
];

const STACK_TOP = 104;
const STACK_STEP = 14;
const stickTop = (i) => STACK_TOP + i * STACK_STEP;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

export default function TopicsSection({ onStartGuidedWriting }) {
  const listRef = useRef(null);
  const wrapRefs = useRef([]);
  const cardRefs = useRef([]);
  const shadeRefs = useRef([]);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;

    const update = () => {
      raf = 0;
      const n = WRITING_PROMPTS.length;
      let current = 0;

      for (let i = 0; i < n; i++) {
        const w = wrapRefs.current[i];
        if (!w) continue;
        if (w.getBoundingClientRect().top <= window.innerHeight * 0.5) current = i;

        const next = wrapRefs.current[i + 1];
        const card = cardRefs.current[i];
        const shade = shadeRefs.current[i];
        if (!next || !card || !shade || reduce) continue;
        const d = next.getBoundingClientRect().top - stickTop(i + 1);
        const p = clamp(1 - d / w.offsetHeight, 0, 1);
        card.style.transform = `scale(${1 - p * 0.06})`;
        shade.style.opacity = String(p * 0.35);
      }
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const goTo = useCallback((i) => {
    const first = wrapRefs.current[0];
    const list = listRef.current;
    if (!first || !list) return;
    const step = first.offsetHeight + parseFloat(getComputedStyle(first).marginBottom);
    const listTop = list.getBoundingClientRect().top + window.scrollY;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: listTop + i * step - stickTop(i), behavior: reduce ? 'auto' : 'smooth' });
  }, []);

  const blankPageButton = (
    <button
      type="button"
      onClick={() => onStartGuidedWriting(WRITING_PROMPTS[0].id)}
      className="font-platform-sans inline-flex items-center gap-2 rounded-full border-2 border-dashed border-neutral-400 px-6 py-3 text-sm font-semibold text-neutral-900 transition-colors hover:border-neutral-900 hover:bg-neutral-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:border-neutral-600 dark:text-neutral-100 dark:hover:border-white dark:hover:bg-white dark:hover:text-neutral-900 dark:focus-visible:outline-white"
    >
      Start with a blank page
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  return (
    <section
      id="topics-section"
      className="scroll-mt-24 border-b border-black/10 bg-neutral-100 py-20 dark:border-white/10 dark:bg-neutral-950 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-14">
          <div className="mb-12 lg:col-span-5 lg:mb-0 lg:sticky lg:top-28 lg:self-start">
            <h2 className="font-platform-serif text-5xl font-medium leading-[1] tracking-tight text-neutral-950 dark:text-white sm:text-6xl lg:text-7xl">
              What can you share?
            </h2>
            <p className="font-platform-sans mt-6 max-w-md text-base leading-relaxed text-neutral-600 dark:text-neutral-400 sm:text-lg">
              Your perspective doesn’t need a category to matter. Pick the thought that nags at you, and keep scrolling until one fits.
            </p>

            <div className="mt-10 hidden lg:block">{blankPageButton}</div>
          </div>

          <div ref={listRef} className="lg:col-span-7">
            {WRITING_PROMPTS.map((prompt, i) => {
              const t = THEMES[i % THEMES.length];
              const tilt = i % 2 ? 'md:rotate-[1.5deg]' : 'md:-rotate-[1.5deg]';
              return (
                <div
                  key={prompt.id}
                  ref={(el) => (wrapRefs.current[i] = el)}
                  className="sticky mb-[22vh] h-[34rem] last:mb-0 sm:h-[28rem]"
                  style={{ top: stickTop(i) }}
                >
                  <article
                    ref={(el) => (cardRefs.current[i] = el)}
                    className="relative h-full overflow-hidden rounded-[2rem] p-6 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.55)] will-change-transform sm:p-9"
                    style={{ background: t.bg, color: t.fg, transformOrigin: 'top center' }}
                  >
                    <div className="grid h-full gap-5 md:grid-cols-[1.15fr_1fr] md:gap-9">
                      <div className="flex min-h-0 flex-col">
                        <h3 className="font-platform-serif text-4xl font-medium leading-[0.98] tracking-tight [text-wrap:balance] sm:text-5xl">
                          {prompt.title}
                        </h3>
                        <p className="font-platform-sans mt-4 max-w-md text-[0.95rem] leading-relaxed opacity-80">
                          {prompt.description}
                        </p>
                        <button
                          type="button"
                          onClick={() => onStartGuidedWriting(prompt.id)}
                          className="font-platform-sans group mt-auto inline-flex w-fit items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold after:absolute after:inset-0 after:rounded-[2rem] after:outline-current after:outline-offset-[-8px] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-4"
                          style={{ background: t.btnBg, color: t.btnFg }}
                        >
                          Follow this thought
                          <ArrowRight
                            className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <blockquote
                        className={`relative self-end rounded-3xl p-5 pt-12 md:self-center md:p-7 md:pt-14 ${tilt}`}
                        style={{ background: t.panel }}
                      >
                        <span
                          className="font-platform-serif absolute left-5 top-1 select-none text-7xl leading-none md:left-7 md:text-8xl"
                          style={{ color: t.mark }}
                          aria-hidden="true"
                        >
                          “
                        </span>
                        <p className="font-platform-serif text-lg italic leading-snug md:text-[1.35rem]">
                          {prompt.example}
                        </p>
                      </blockquote>
                    </div>

                    <div
                      ref={(el) => (shadeRefs.current[i] = el)}
                      className="pointer-events-none absolute inset-0 bg-black opacity-0"
                      aria-hidden="true"
                    />
                  </article>
                </div>
              );
            })}

            <div className="mt-16 lg:hidden">{blankPageButton}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
