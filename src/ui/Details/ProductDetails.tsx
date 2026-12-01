import { useProduct } from '../../core/preferences/ProductContext';

export default function ProductDetails() {
  const { product } = useProduct();
  return (
    <section className="product-details" id="details" aria-labelledby="details-title">
      <div className="details-inner">
        <p className="eyebrow">Product reference</p>
        <h2 id="details-title">{product.name}</h2>
        <div className="product-reference-layout">
          <img src={product.image} alt={`${product.name} supplied reference photograph`} />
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
  );
}
