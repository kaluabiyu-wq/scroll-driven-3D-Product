import ProductComparison from '../Comparison/ProductComparison';
import { useProduct } from '../../core/preferences/ProductContext';

export default function ProductDetails() {
  const { product } = useProduct();
  const questions = product.id === 'halo-h1'
    ? [
        { q: 'How long does the battery last?', a: 'The Halo H1 concept is designed for up to 40 hours of playback. Actual battery life would vary with volume and usage.' },
        { q: 'How do I charge the headphones?', a: 'Connect the headphones to a compatible USB-C power source. Charging specifications are illustrative.' },
        { q: 'Can I choose a different finish?', a: 'Yes. Use the finish selector to preview Graphite, Sand or Ice.' },
        { q: 'Are these specifications final?', a: 'Halo H1 is a fictional concept product for this interactive showcase. Specifications are illustrative, not a retail offer.' },
      ]
    : [
        { q: 'Can I customize the finish?', a: `Yes. Choose a finish in the product panel to preview ${product.name} in different colors.` },
        { q: 'Are these products available to purchase?', a: 'This is a front-end product concept demo. The Add to bag control is local only; checkout and payment are not connected.' },
        { q: 'Are the specifications final?', a: 'Product details and prices are illustrative placeholders for this interactive showcase.' },
      ];

  return (
    <section className="product-details" id="details" aria-labelledby="details-title">
      <div className="details-inner">
        <p className="eyebrow">The essentials</p>
        <h2 id="details-title">{product.name}, thoughtfully designed.</h2>
        <div className="spec-grid">
          {product.specs.map((spec) => (
            <article className="spec-card" key={spec}>
              <strong>✓</strong>
              <span>{spec}</span>
            </article>
          ))}
        </div>
        {product.id === 'halo-h1' && <ProductComparison />}
        <div className="faq" aria-labelledby="faq-title">
          <h3 id="faq-title">Frequently asked questions</h3>
          {questions.map((item) => (
            <details className="faq-item" key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
        <p className="concept-note">This is an interactive product concept showcase. Product details and prices are illustrative; checkout is not connected.</p>
      </div>
    </section>
  );
}
