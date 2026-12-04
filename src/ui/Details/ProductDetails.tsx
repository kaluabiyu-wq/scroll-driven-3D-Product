import { useProduct } from '../../core/preferences/ProductContext';
import { getLaunchContent } from '../../config/content';
import ProductComparison from '../Comparison/ProductComparison';
import ResponsiveProductImage from '../media/ResponsiveProductImage';

export default function ProductDetails() {
  const { product } = useProduct();
  const content = getLaunchContent(product.id);
  return (
    <>
      <section className="product-details" id="details" aria-labelledby="details-title">
        <div className="details-inner">
          <p className="eyebrow">Product reference</p>
          <h2 id="details-title">{product.name}</h2>
          <div className="product-reference-layout">
            <ResponsiveProductImage src={product.image} alt={`${product.name} supplied reference photograph`} sizes="(max-width: 700px) 90vw, 42vw" />
            <div>
              <p>{product.description}</p>
              <ul className="product-reference-facts">
                {product.specs.map((spec) => <li key={spec}>{spec}</li>)}
              </ul>
              <p className="concept-note">Only visible details from the supplied photograph are described here. Price, technical specifications, availability and warranty information were not included in the supplied product images and should be confirmed before publication.</p>
              {product.modelNote && <p className="concept-note">{product.modelNote}</p>}
            </div>
          </div>
        </div>
      </section>

      <section className="launch-section" aria-labelledby="specs-title">
        <div className="launch-section__inner">
          <p className="eyebrow">01 / At a glance</p>
          <h2 id="specs-title">The details, clearly.</h2>
          <div className="launch-spec-grid">
            {content.specs.map((spec) => <article className="launch-spec" key={spec.label}>
              <span>{spec.label}</span><strong>{spec.value}</strong>
              {spec.placeholder && <small>CONTENT PLACEHOLDER</small>}
            </article>)}
          </div>
        </div>
      </section>

      <section className="launch-section launch-section--soft" aria-labelledby="features-title">
        <div className="launch-section__inner">
          <p className="eyebrow">02 / Product story</p>
          <h2 id="features-title">Made to make sense.</h2>
          <div className="launch-feature-grid">
            {content.features.map((feature, index) => <article className="launch-feature" key={feature.title}>
              <span className="launch-feature__index">0{index + 1}</span><h3>{feature.title}</h3><p>{feature.description}</p>
              <small>EDIT IN src/config/content.ts</small>
            </article>)}
          </div>
        </div>
      </section>

      <section className="launch-section" aria-labelledby="box-title">
        <div className="launch-section__inner launch-box-layout">
          <div><p className="eyebrow">03 / Unboxing</p><h2 id="box-title">In the box.</h2><p className="launch-intro">Package contents are awaiting owner confirmation.</p></div>
          <ol className="launch-box-list">{content.inTheBox.map((item, index) => <li key={`${index}-${item}`}><span>0{index + 1}</span>{item}</li>)}</ol>
        </div>
      </section>

      <ProductComparison />

      <section className="launch-section launch-section--soft" aria-labelledby="faq-title">
        <div className="launch-section__inner launch-faq-layout">
          <div><p className="eyebrow">04 / Support</p><h2 id="faq-title">Frequently asked questions.</h2></div>
          <div className="launch-faq-list">{content.faq.map((item) => <details className="launch-faq" key={item.question}>
            <summary>{item.question}<span aria-hidden="true">＋</span></summary><p>{item.answer}</p>
          </details>)}</div>
        </div>
      </section>

      <section className="launch-section" aria-labelledby="reviews-title">
        <div className="launch-section__inner">
          <p className="eyebrow">05 / From the community</p><h2 id="reviews-title">Words from customers.</h2>
          <p className="launch-placeholder-notice">Preview content only — these are not real customer reviews. Replace or remove before publishing.</p>
          <div className="launch-review-grid">{content.testimonials.map((review, index) => <figure className="launch-review" key={`${review.author}-${index}`}>
            <blockquote>“{review.quote}”</blockquote><figcaption>{review.author} <span>· Placeholder</span></figcaption>
          </figure>)}</div>
        </div>
      </section>
      <footer className="site-footer">
        <a className="site-footer__brand" href="#intro">HALO<span>®</span></a>
        <p>Objects for everyday.</p>
        <nav aria-label="Footer navigation"><a href="#details">Details</a><a href="#specs-title">Specifications</a><a href="#faq-title">FAQ</a></nav>
        <small>© {new Date().getFullYear()} Halo. Replace this footer with approved company and legal information.</small>
      </footer>
    </>
  );
}
