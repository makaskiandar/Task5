
import { useState } from "react";
import {
  X,
  Trash2,
  CheckCircle,
  Minus,
  Plus,
  ArrowLeft,
  ShieldCheck,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import { ID, Permission, Role } from "appwrite";

import { useCart } from "../../Context/CartContext";
import { useAuth } from "../../Context/AuthContext";

import {
  tablesDB,
  DATABASE_ID,
  ORDERS_TABLE_ID,
} from "../../lib/appwrite";

function CartDrawer({ onClose }) {
  const {
    cartItems,
    cartCount,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { user } = useAuth();

  // PAGE STATES
  const [showCheckout, setShowCheckout] = useState(false);
  const [orderDetails, setOrderDetails] = useState(null);

  // CUSTOMER FORM
  const [customer, setCustomer] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
    address: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // PRICE
  const formatPrice = (price) =>
    `PKR ${Number(price).toLocaleString("en-PK")}`;

  const getPrice = (item) =>
    user
      ? item.discountedPrice ?? Math.round(item.price * 0.9)
      : item.price;

  const total = cartItems.reduce(
    (sum, item) => sum + getPrice(item) * item.quantity,
    0
  );

  // FORM INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;

    setCustomer((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // OPEN CHECKOUT
  const openCheckout = () => {
    if (!user) {
      setError("Please sign in before proceeding to checkout.");
      return;
    }

    setError("");
    setShowCheckout(true);
  };

  // PLACE ORDER AND SAVE TO APPWRITE
  const confirmOrder = async (e) => {
    e.preventDefault();

    if (!user) {
      setError("Please sign in before placing your order.");
      return;
    }

    if (cartItems.length === 0) return;

    setLoading(true);
    setError("");

    const orderNumber = `MH-${Date.now()
      .toString()
      .slice(-6)}`;

    try {
      const orderItems = cartItems.map((item) => ({
        productId: item.id,
        name: item.name,
        price: getPrice(item),
        quantity: item.quantity,
        image: item.image,
      }));

      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: ORDERS_TABLE_ID,
        rowId: ID.unique(),

        data: {
          userId: user.$id,
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone,
          deliveryAddress: customer.address,
          items: JSON.stringify(orderItems),
          total: total,
          status: "Pending",
        },

        permissions: [
          Permission.read(Role.user(user.$id)),
        ],
      });

      // KEEP ORDER INFORMATION FOR CONFIRMATION SCREEN
      setOrderDetails({
        orderNumber,
        customer: { ...customer },
        items: [...cartItems],
        total,
      });

      // CLEAR CART AFTER SUCCESS
      clearCart();

    } catch (err) {
      console.error("Order creation failed:", err);

      setError(
        err.message ||
        "Could not place your order. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* =========================================
          EXISTING CART SIDEBAR
      ========================================= */}

      <div
        className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

      <aside className="fixed top-0 right-0 z-[101] h-dvh w-full max-w-[455px] bg-[#faf7f2] shadow-2xl flex flex-col animate-[slideIn_0.3s_ease-out]">

        {/* HEADER */}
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

              <ShoppingBag
                size={42}
                className="text-[#c9a65e] mb-5"
              />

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
                          updateQuantity(
                            item.id,
                            item.quantity - 1
                          )
                        }
                        disabled={item.quantity <= 1}
                        className="text-gray-600 disabled:opacity-30"
                      >
                        <Minus size={14} />
                      </button>

                      <span className="text-xs font-semibold">
                        {item.quantity}
                      </span>

                      <button
                        onClick={() =>
                          updateQuantity(
                            item.id,
                            item.quantity + 1
                          )
                        }
                        className="text-gray-600"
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

        {/* CART CHECKOUT BUTTON */}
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

            {error && (
              <p className="bg-red-50 text-red-600 text-xs p-3 rounded mb-4">
                {error}
              </p>
            )}

            <button
              onClick={openCheckout}
              className="w-full bg-[#d2b16f] hover:bg-[#c3a05b] text-black py-4 text-[11px] font-bold tracking-[3px] transition"
            >
              CONFIRM ORDER
              <ArrowRight
                size={15}
                className="inline ml-2"
              />
            </button>

          </div>
        )}

      </aside>


      {/* =========================================
          PAGE 2: PRIVATE CHECKOUT
      ========================================= */}

      {showCheckout && !orderDetails && (

        <div className="fixed inset-0 z-[120] bg-[#faf7f2] overflow-y-auto">

          {/* CHECKOUT HEADER */}
          <header className="bg-[#252525] text-white px-5 sm:px-10 py-5 flex items-center justify-between">

            <div>
              <h2 className="font-serif text-xl tracking-[3px]">
                MAHI'S
              </h2>

              <p className="text-[9px] tracking-[4px] text-[#d2b16f]">
                CLOTHING
              </p>
            </div>

            <button
              onClick={() => setShowCheckout(false)}
              className="text-white hover:text-[#d2b16f] text-xs tracking-widest"
            >
              <ArrowLeft size={15} className="inline mr-2" />
              BACK TO BAG
            </button>

          </header>

          <main className="max-w-[880px] mx-auto px-5 sm:px-8 py-10 sm:py-12">

            {/* PAGE TITLE */}
            <button
              onClick={() => setShowCheckout(false)}
              className="text-[#77716a] text-[10px] tracking-[2px] mb-6 hover:text-[#ad8950]"
            >
              <ArrowLeft size={13} className="inline mr-2" />
              CONTINUE SHOPPING
            </button>

            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">

              <div>
                <p className="text-[#ad8950] text-[10px] tracking-[4px] mb-2">
                  MAHI'S ATELIER
                </p>

                <h1 className="font-serif text-4xl text-[#242424]">
                  Private Checkout
                </h1>
              </div>

              <p className="text-xs text-gray-500">
                Complete your delivery details to confirm your couture order.
              </p>

            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] gap-6 items-start">

              {/* CUSTOMER FORM */}
              <form
                onSubmit={confirmOrder}
                className="bg-white rounded-2xl border border-[#eee8df] shadow-sm p-6 sm:p-8"
              >

                <div className="flex items-center gap-3 border-b border-[#eee8df] pb-5 mb-6">

                  <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center text-xs">
                    1
                  </div>

                  <div>
                    <h2 className="font-serif text-lg text-[#242424]">
                      Customer & Delivery Information
                    </h2>

                    <p className="text-[10px] text-gray-400">
                      All order details are saved securely for atelier processing.
                    </p>
                  </div>

                </div>

                <div className="space-y-5">

                  {/* NAME */}
                  <div>
                    <label className="block text-[9px] tracking-[2px] text-[#77716a] mb-2">
                      FULL NAME *
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={customer.name}
                      onChange={handleChange}
                      placeholder="e.g. Ayesha Khan"
                      required
                      className="w-full border border-[#ddd8d0] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c9a65e]"
                    />
                  </div>

                  {/* EMAIL + PHONE */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                    <div>
                      <label className="block text-[9px] tracking-[2px] text-[#77716a] mb-2">
                        EMAIL ADDRESS *
                      </label>

                      <input
                        type="email"
                        name="email"
                        value={customer.email}
                        onChange={handleChange}
                        placeholder="you@example.com"
                        required
                        className="w-full border border-[#ddd8d0] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c9a65e]"
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] tracking-[2px] text-[#77716a] mb-2">
                        PHONE NUMBER *
                      </label>

                      <input
                        type="tel"
                        name="phone"
                        value={customer.phone}
                        onChange={handleChange}
                        placeholder="+92 300 1234567"
                        required
                        pattern="[+0-9][0-9\s-]{8,19}"
                        className="w-full border border-[#ddd8d0] rounded-xl px-4 py-3 text-sm outline-none focus:border-[#c9a65e]"
                      />
                    </div>

                  </div>

                  {/* ADDRESS */}
                  <div>
                    <label className="block text-[9px] tracking-[2px] text-[#77716a] mb-2">
                      COMPLETE DELIVERY ADDRESS *
                    </label>

                    <textarea
                      name="address"
                      value={customer.address}
                      onChange={handleChange}
                      placeholder="House / Street, Sector / Block, City (e.g. Garden Town, Lahore)"
                      rows={3}
                      required
                      className="w-full border border-[#ddd8d0] rounded-xl px-4 py-3 text-sm outline-none resize-none focus:border-[#c9a65e]"
                    />
                  </div>

                  {/* PAYMENT INFORMATION */}
                  <div className="border border-[#eee5d9] bg-[#faf8f4] rounded-xl p-4 flex items-center justify-between gap-3">

                    <div className="flex items-center gap-3">

                      <ShieldCheck
                        size={19}
                        className="text-[#a88a4f]"
                      />

                      <div>
                        <p className="text-xs font-semibold text-[#292929]">
                          Cash on Delivery & Atelier Concierge
                        </p>

                        <p className="text-[9px] text-gray-400 mt-1">
                          Complimentary insured luxury garment delivery
                        </p>
                      </div>

                    </div>

                    <span className="text-[9px] bg-[#f5efe1] text-[#a88a4f] px-3 py-1 rounded-full">
                      FREE
                    </span>

                  </div>

                  {/* ERROR */}
                  {error && (
                    <p className="bg-red-50 text-red-600 text-xs p-3 rounded-lg">
                      {error}
                    </p>
                  )}

                  {/* PLACE ORDER */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-[#d9bb78] to-[#b99550] hover:brightness-95 text-black py-4 rounded-xl text-[10px] font-bold tracking-[3px] shadow-md transition disabled:opacity-60"
                  >
                    {loading
                      ? "PROCESSING YOUR ORDER..."
                      : "PLACE ORDER NOW"}
                  </button>

                </div>

              </form>


              {/* ORDER SUMMARY */}
              <div className="bg-white rounded-2xl shadow-lg border border-[#eee8df] overflow-hidden">

                <div className="bg-[#111111] text-white px-5 py-5">

                  <p className="text-[#d2b16f] text-[9px] tracking-[3px]">
                    ORDER SUMMARY
                  </p>

                  <div className="flex items-center justify-between mt-1">

                    <h2 className="font-serif text-lg">
                      Products You're Purchasing
                    </h2>

                    <span className="bg-[#383329] text-[#e5cb91] text-[9px] px-3 py-1 rounded-full">
                      {cartCount} Items
                    </span>

                  </div>

                </div>

                <div className="p-5 space-y-5 max-h-[350px] overflow-y-auto">

                  {cartItems.map((item) => (

                    <div
                      key={item.id}
                      className="flex gap-3 items-center"
                    >

                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-[66px] h-[78px] object-cover rounded-lg border border-[#eee5d9]"
                      />

                      <div className="flex-1 min-w-0">

                        <h3 className="font-serif text-sm text-[#292929]">
                          {item.name}
                        </h3>

                        <p className="text-[10px] text-gray-400 mt-1">
                          Qty: {item.quantity}
                        </p>

                      </div>

                      <p className="text-[10px] font-semibold text-[#a88a4f] whitespace-nowrap">
                        {formatPrice(getPrice(item) * item.quantity)}
                      </p>

                    </div>

                  ))}

                </div>

                <div className="border-t border-[#eee8df] bg-[#faf9f5] px-5 py-5 space-y-4">

                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Subtotal</span>
                    <span>{formatPrice(total)}</span>
                  </div>

                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Atelier Delivery</span>
                    <span className="text-[#a88a4f] font-semibold text-[9px]">
                      COMPLIMENTARY
                    </span>
                  </div>

                  <div className="border-t border-[#e7e0d5] pt-4 flex justify-between items-center">

                    <span className="text-[10px] font-bold tracking-[2px]">
                      TOTAL PAYABLE
                    </span>

                    <span className="font-serif text-xl font-bold text-[#242424]">
                      {formatPrice(total)}
                    </span>

                  </div>

                </div>

              </div>

            </div>

          </main>

        </div>
      )}


      {/* =========================================
          PAGE 3: ORDER CONFIRMATION
      ========================================= */}

      {orderDetails && (

        <div className="fixed inset-0 z-[130] bg-[#faf7f1] overflow-y-auto">

          {/* HEADER */}
          <header className="bg-[#252525] text-white px-5 sm:px-10 py-5 flex items-center justify-between">

            <div>
              <h2 className="font-serif text-xl tracking-[3px]">
                MAHI'S
              </h2>

              <p className="text-[9px] tracking-[4px] text-[#d2b16f]">
                CLOTHING
              </p>
            </div>

            <span className="text-[9px] tracking-[2px] text-[#d2b16f]">
              MAHI'S ATELIER
            </span>

          </header>

          <main className="min-h-[calc(100dvh-75px)] flex items-center justify-center px-5 py-12">

            <div className="bg-white w-full max-w-[505px] border border-[#e9e2d7] rounded-2xl shadow-xl px-5 sm:px-9 py-10 sm:py-12 text-center">

              {/* SUCCESS ICON */}
              <div className="w-12 h-12 rounded-full bg-[#101010] flex items-center justify-center mx-auto mb-5">
                <CheckCircle
                  size={24}
                  className="text-[#d2b16f]"
                />
              </div>

              <p className="text-[#ad8950] text-[9px] tracking-[4px] mb-3">
                ORDER CONFIRMED
              </p>

              <h1 className="font-serif text-3xl text-[#242424] mb-3">
                Thank You for Your Order!
              </h1>

              <p className="text-xs text-gray-500 leading-6 mb-7">

                Order{" "}
                <span className="font-bold text-[#292929]">
                  {orderDetails.orderNumber}
                </span>{" "}
                has been confirmed for{" "}
                <span className="font-semibold text-[#292929]">
                  {orderDetails.customer.name}
                </span>
                . Our Lahore atelier will contact you at{" "}
                <span className="font-bold text-[#292929]">
                  {orderDetails.customer.phone}
                </span>
                .

              </p>

              {/* ORDER INFORMATION */}
              <div className="bg-[#faf9f5] border border-[#eee8df] rounded-xl p-4 sm:p-5 text-left space-y-4">

                <div className="flex justify-between gap-3 text-[10px]">
                  <span className="text-gray-400">Email:</span>

                  <span className="text-[#292929] font-medium break-all text-right">
                    {orderDetails.customer.email}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-[10px]">
                  <span className="text-gray-400">Phone:</span>

                  <span className="text-[#292929] font-medium text-right">
                    {orderDetails.customer.phone}
                  </span>
                </div>

                <div className="flex justify-between gap-3 text-[10px]">
                  <span className="text-gray-400">Delivery Address:</span>

                  <span className="text-[#292929] font-medium text-right max-w-[65%]">
                    {orderDetails.customer.address}
                  </span>
                </div>

                <div className="border-t border-[#e9e2d7] pt-3">

                  <p className="text-[10px] text-gray-400 mb-3">
                    Purchased Products:
                  </p>

                  <div className="space-y-3">

                    {orderDetails.items.map((item) => (

                      <div
                        key={item.id}
                        className="flex justify-between gap-3 text-[10px]"
                      >

                        <span className="text-[#292929]">
                          {item.name} (x{item.quantity})
                        </span>

                        <span className="font-medium whitespace-nowrap">
                          {formatPrice(
                            getPrice(item) * item.quantity
                          )}
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

                <div className="border-t border-[#e9e2d7] pt-4 flex justify-between items-center">

                  <span className="text-[10px] font-bold">
                    Total Paid / COD:
                  </span>

                  <span className="font-serif text-lg font-bold text-[#a88a4f]">
                    {formatPrice(orderDetails.total)}
                  </span>

                </div>

              </div>

              {/* BACK TO COLLECTION */}
              <button
                onClick={() => {
                  setOrderDetails(null);
                  setShowCheckout(false);
                  onClose();
                }}
                className="mt-7 bg-gradient-to-r from-[#d9bb78] to-[#b99550] hover:brightness-95 text-black px-9 py-4 rounded-full text-[10px] font-bold tracking-[2px] shadow-md transition"
              >
                BACK TO COLLECTION
              </button>

            </div>

          </main>

        </div>
      )}

    </>
  );
}

export default CartDrawer;
