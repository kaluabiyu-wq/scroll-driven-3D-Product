import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { chapters } from '../config/chapters';
import { useProduct } from '../core/preferences/ProductContext';

gsap.registerPlugin(ScrollTrigger);

/**
 * The scrolling content. Total height = one viewport per chapter.
 * Each chapter's text fades in, holds, then fades out as its section passes.
 * The last chapter keeps its text, because the page ends before it can leave.
 */
export default function Story() {
  const { product } = useProduct();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.chapter').forEach((section, i) => {
        const text = section.querySelector('.chapter-text');
        const isLast = i === chapters.length - 1;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        });

        tl.fromTo(text, { opacity: 0, y: 42, x: i % 2 === 0 ? -14 : 14 }, { opacity: 1, y: 0, x: 0, duration: 1, ease: 'power2.out' });
        if (!isLast) {
          tl.to(text, { opacity: 1, duration: 2 }).to(text, { opacity: 0, y: -46, x: i % 2 === 0 ? 10 : -10, duration: 1 });
        }
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div id="story" ref={root} aria-label={`${product.name} product story`}>
      {chapters.map((c, i) => (
        <section
          key={c.id}
          id={c.id}
          className={`chapter chapter--${c.align}${c.id === 'design' || c.id === 'explode' ? ' chapter--pinned' : ''}`}
          aria-labelledby={`${c.id}-title`}
          style={{ height: `${(c.end - c.start) * 700 + (i === chapters.length - 1 ? 100 : 0)}svh`, minHeight: '0' }}
        >
          <div className={`chapter-text${c.id === 'intro' ? ' chapter-text--hero' : ''}`}>
            {c.id === 'intro' && <p className="hero-kicker"><span className="hero-kicker__mark" /> HALO / OBJECTS FOR EVERYDAY</p>}
            {c.id === 'intro' ? (
              <h1 id={`${c.id}-title`}><span className="hero-title__prefix">Meet</span> {product.name}<span className="hero-title__period">.</span></h1>
            ) : (
              <h2 id={`${c.id}-title`}>{product.story[c.id]?.title ?? c.title}</h2>
            )}
            <p className={c.id === 'intro' ? 'hero-description' : undefined}>{c.id === 'intro' ? product.description : c.id === 'buy' ? `Explore ${product.name} in your preferred finish.` : (product.story[c.id]?.text ?? c.text)}</p>
            {c.id === 'intro' && <a className="cta hero-cta magnetic-button" href="#details">Discover the details <span aria-hidden="true">↗</span></a>}
            {c.cta && (
              <a className="cta magnetic-button" href="#details">
                {c.cta}
              </a>
            )}
            {c.id === 'intro' && <span className="hero-index">01 — THE COLLECTION</span>}
          </div>
        </section>
      ))}
    </div>
  );
}
