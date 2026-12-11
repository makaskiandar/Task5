
import { useState } from "react";
import { X, Trash2, CheckCircle, Minus, Plus } from "lucide-react";
import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";

function CartDrawer({ onClose }) {
  const {
    cartItems,
    cartCount,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user } = useAuth();
  const [showSuccess, setShowSuccess] = useState(false);

  const formatPrice = (price) =>
    `PKR ${price.toLocaleString("en-PK")}`;

  const getPrice = (item) =>
  user
    ? item.discountedPrice ?? Math.round(item.price * 0.9)
    : item.price;

  const total = cartItems.reduce(
    (sum, item) => sum + getPrice(item) * item.quantity,
    0
  );

  const confirmOrder = () => {
    clearCart();
    setShowSuccess(true);
  };

  return (
    <>
      {/* DARK BLURRED BACKGROUND */}
      <div
        className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* SHOPPING BAG DRAWER */}
      <aside className="fixed top-0 right-0 z-[101] h-dvh w-full max-w-[455px] bg-[#faf7f2] shadow-2xl flex flex-col animate-[slideIn_0.3s_ease-out]">

        {/* DRAWER HEADER */}
        <div className="bg-[#101010] text-white px-6 py-6 flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-serif text-2xl">
              Your Shopping Bag
            </h2>
            <p className="text-[#c9a65e] text-[10px] tracking-[3px] mt-2">
              MAHI'S BOUTIQUE
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close shopping bag"
            className="text-[#bdb8b0] hover:text-[#c9a65e] transition"
          >
            <X size={24} />
          </button>
        </div>

        {/* CART ITEMS */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <p className="font-serif text-2xl text-[#292929] mb-3">
                Your bag is empty
              </p>
              <p className="text-gray-500 text-sm mb-6">
                Discover something beautiful for your wardrobe.
              </p>
              <button
                onClick={onClose}
                className="bg-[#c9a65e] text-black px-7 py-3 text-[10px] tracking-[2px] font-bold"
              >
                CONTINUE SHOPPING
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#eee5d9] rounded-xl p-4 flex gap-4 items-center shadow-sm"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-[82px] h-[105px] object-cover bg-[#eee9e1] shrink-0"
                  />

                  <div className="flex-1 min-w-0">
                    <h3 className="font-serif text-[15px] text-[#292929] leading-6">
                      {item.name}
                    </h3>

                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {user && (
                        <span className="text-gray-400 text-[10px] line-through">
                          {formatPrice(item.price)}
                        </span>
                      )}

                      <span className="text-[#ad8950] font-semibold text-xs">
                        {formatPrice(getPrice(item))}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-3">
                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity - 1)
                        }
                        disabled={item.quantity <= 1}
                        className="text-gray-600 disabled:opacity-30"
                        aria-label="Decrease quantity"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="text-xs font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(item.id, item.quantity + 1)
                        }
                        className="text-gray-600"
                        aria-label="Increase quantity"
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label={`Remove ${item.name}`}
                    className="text-gray-400 hover:text-red-500 transition self-start mt-2"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* FIXED TOTAL AND CHECKOUT */}
        {cartItems.length > 0 && (
          <div className="bg-white border-t border-gray-200 px-6 py-6 shrink-0">
            <div className="flex items-center justify-between mb-5">
              <span className="text-[#8b8175] text-[11px] tracking-[2px]">
                ESTIMATED TOTAL
              </span>

              <span className="font-serif text-xl font-semibold text-black">
                {formatPrice(total)}
              </span>
            </div>

            {user && (
              <p className="text-[11px] text-[#ad8950] mb-4">
                Your 10% member discount is applied.
              </p>
            )}

            <button
              onClick={confirmOrder}
              className="w-full bg-[#d2b16f] hover:bg-[#c3a05b] text-black py-4 text-[11px] font-bold tracking-[3px] transition"
            >
              CONFIRM ORDER
            </button>
          </div>
        )}
      </aside>

      {/* THANK YOU POPUP */}
      {showSuccess && (
        <div className="fixed inset-0 z-[110] bg-black/70 flex items-center justify-center p-5">
          <div className="bg-[#faf7f2] w-full max-w-[420px] px-8 py-12 text-center shadow-2xl relative">
            <button
              onClick={() => {
                setShowSuccess(false);
                onClose();
              }}
              className="absolute top-5 right-5 text-gray-500 hover:text-black"
              aria-label="Close confirmation"
            >
              <X size={21} />
            </button>

            <CheckCircle
              size={48}
              className="text-[#b18e4b] mx-auto mb-5"
            />

            <p className="text-[#ad8950] text-[10px] tracking-[3px] mb-3">
              ORDER CONFIRMED
            </p>

            <h2 className="font-serif text-3xl text-[#292929] mb-4">
              Thank You!
            </h2>

            <p className="text-gray-600 text-sm leading-7 mb-8">
              Thank you for shopping with Mahi's Clothing.
              Your order has been confirmed. We hope you love
              your purchase!
            </p>

            <button
              onClick={() => {
                setShowSuccess(false);
                onClose();
              }}
              className="bg-[#292929] text-white px-8 py-4 text-[10px] tracking-[2px] hover:bg-[#c9a65e] hover:text-black transition"
            >
              CONTINUE SHOPPING
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default CartDrawer;
