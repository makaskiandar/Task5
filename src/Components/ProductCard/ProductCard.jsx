
import { ShoppingBag } from "lucide-react";
import { useAuth } from "../../Context/AuthContext";
import { useCart } from "../../Context/CartContext";

function ProductCard({ product }) {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const originalPrice = product.price;

  const discountedPrice =
    product.discountedPrice ??
    Math.round(originalPrice * 0.9);

  const formatPrice = (price) =>
    `PKR ${price.toLocaleString("en-PK")}`;

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-[#eee5d9] shadow-sm hover:shadow-xl transition duration-300">

      <div className="relative overflow-hidden aspect-[3/4] bg-[#eee9e1]">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />

        {user && (
          <span className="absolute top-4 left-4 bg-[#c9a65e] text-black text-[10px] font-bold tracking-wider px-3 py-2">
            10% OFF
          </span>
        )}
      </div>

      <div className="px-5 py-5">

        <p className="text-[#ad8950] text-[10px] tracking-[2px] mb-2">
          {product.category}
        </p>

        <h3 className="font-serif text-lg text-[#292929] mb-2">
          {product.name}
        </h3>

        {product.description && (
          <p className="text-gray-500 text-xs leading-5 mb-3">
            {product.description}
          </p>
        )}

        <div className="flex items-center gap-3 mb-5">
          {user ? (
            <>
              <span className="text-[#ad8950] font-semibold text-sm">
                {formatPrice(discountedPrice)}
              </span>

              <span className="text-gray-400 text-xs line-through">
                {formatPrice(originalPrice)}
              </span>
            </>
          ) : (
            <span className="text-[#292929] text-sm font-semibold">
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>

        <button
          onClick={() => addToCart(product)}
          className="w-full bg-[#292929] text-white py-3 flex rounded-3xl items-center justify-center gap-2 text-[11px] tracking-[2px] font-semibold hover:bg-[#c9a65e] hover:text-black transition duration-300"
        >
          <ShoppingBag size={16} />
          ADD TO BAG
        </button>
      </div>
    </div>
  );
}

export default ProductCard;
