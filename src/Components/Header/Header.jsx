
import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Menu,
  X,
  UploadCloud,
} from "lucide-react";

import { useAuth } from "../../Context/AuthContext";
import { useCart } from "../../Context/CartContext";
import { useProducts } from "../../Context/ProductContext";

import CartDrawer from "../CartDrawer/CartDrawer";
import UploadProductModal from "../UploadProductModal/UploadProductModal";

function Header() {
  const { user, logout } = useAuth();
  const { cartCount } = useCart();
  const { refreshProducts } = useProducts();

  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const openUpload = () => {
    setMenuOpen(false);

    if (!user) {
      navigate("/login");
      return;
    }

    setUploadOpen(true);
  };

  const navItems = [
    { name: "HOME", path: "/" },
    { name: "ABOUT US", path: "/about" },
    { name: "CONTACT", path: "/contact" },
  ];

  const navLinkClass = ({ isActive }) =>
    `text-[11px] font-semibold tracking-[2px] pb-2 transition-all ${
      isActive
        ? "text-white border-b-2 border-[#c9a65e]"
        : "text-[#bdb8b0] hover:text-[#c9a65e] border-b-2 border-transparent"
    }`;

  return (
    <>
      <header className="w-full bg-[#252525] border-b border-[#927746] relative z-50">
        <div className="max-w-[1440px] mx-auto px-4 md:px-[5.5%] min-h-[76px] flex items-center justify-between gap-3">

          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="flex items-center gap-2 md:gap-3 shrink-0"
          >
            <div className="w-10 h-10 md:w-12 md:h-12 rounded-full border border-[#927746] flex items-center justify-center text-[#c9a65e] text-xl md:text-2xl">
              ✿
            </div>

            <div>
              <h2 className="text-[#e8dfce] font-serif text-base md:text-lg tracking-[2px] md:tracking-[3px]">
                MAHI'S
              </h2>
              <span className="block text-[#c9a65e] text-[9px] md:text-[10px] tracking-[3px]">
                CLOTHING
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 lg:gap-9">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                className={navLinkClass}
              >
                {item.name}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-5">

            <button
              onClick={openUpload}
              className="hidden md:flex items-center gap-2 border border-[#927746] rounded-full px-4 py-3 text-[#d7bd88] text-[10px] font-bold tracking-[1.5px] hover:bg-[#c9a65e] hover:text-black transition"
            >
              <UploadCloud size={16} />
              UPLOAD PRODUCT
            </button>

            <button
              onClick={() => {
                setCartOpen(true);
                setMenuOpen(false);
              }}
              aria-label="Open shopping bag"
              className="relative text-[#eee8dc] hover:text-[#c9a65e] transition p-1"
            >
              <ShoppingBag size={21} />

              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 min-w-5 h-5 px-1 rounded-full bg-[#c9a65e] text-black text-[10px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {user ? (
              <div className="hidden sm:flex items-center gap-3">
                <div className="flex items-center gap-2 border border-[#705c38] rounded-full px-3 py-2">
                  <span className="text-white text-xs">
                    Hi, {user.name}
                  </span>
                  <span className="bg-[#c9a65e] text-black text-[9px] font-bold px-2 py-1 rounded-full">
                    10% OFF
                  </span>
                </div>

                <button
                  onClick={logout}
                  className="text-[#bdb8b0] text-[10px] tracking-wider hover:text-[#c9a65e] transition"
                >
                  LOG OUT
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="hidden sm:block bg-[#c9a65e] text-[#171717] px-5 md:px-7 py-3 rounded-full text-[10px] font-bold tracking-[2px] hover:bg-[#dfbd79] transition"
              >
                SIGN IN
              </Link>
            )}

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle navigation menu"
              className="md:hidden text-[#c9a65e] p-1"
            >
              {menuOpen ? <X size={25} /> : <Menu size={25} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden bg-[#1e1e1e] border-t border-[#705c38] px-6 py-6">
            <nav className="flex flex-col gap-6">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={navLinkClass}
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>

            <button
              onClick={openUpload}
              className="flex items-center gap-3 mt-7 text-[#d7bd88] text-xs tracking-widest"
            >
              <UploadCloud size={17} />
              UPLOAD PRODUCT
            </button>

            <div className="border-t border-[#705c38] mt-6 pt-5">
              {user ? (
                <div className="flex flex-col gap-4">
                  <div className="text-white text-sm">
                    Hi, {user.name}
                    <span className="ml-2 bg-[#c9a65e] text-black text-[9px] font-bold px-2 py-1 rounded-full">
                      10% OFF
                    </span>
                  </div>

                  <button
                    onClick={async () => {
                      await logout();
                      setMenuOpen(false);
                    }}
                    className="text-left text-[#c9a65e] text-xs tracking-widest"
                  >
                    LOG OUT
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="inline-block bg-[#c9a65e] text-black px-7 py-3 rounded-full text-[10px] font-bold tracking-widest"
                >
                  SIGN IN
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {cartOpen && (
        <CartDrawer onClose={() => setCartOpen(false)} />
      )}

      {uploadOpen && (
        <UploadProductModal
          onClose={() => setUploadOpen(false)}
          onSuccess={refreshProducts}
        />
      )}
    </>
  );
}

export default Header;
