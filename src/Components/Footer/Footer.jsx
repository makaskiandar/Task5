
import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="bg-[#101010] text-[#e8dfce] px-6 md:px-[4%] py-10">

      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-center justify-between gap-8">

        {/* BRAND */}
        <div className="text-center md:text-left">
          <h2 className="font-serif text-xl tracking-[3px]">
            MAHI'S CLOTHING
          </h2>

          <p className="text-[#c9a65e] text-[10px] tracking-[2px] mt-2">
            TIMELESS LUXURY. CRAFTED WITH GRACE.
          </p>
        </div>

        {/* LINKS */}
        <nav className="flex items-center gap-7">
          <Link to="/" className="text-[#c8c1b7] text-xs tracking-wider hover:text-[#c9a65e] transition">
            Home
          </Link>

          <Link to="/about" className="text-[#c8c1b7] text-xs tracking-wider hover:text-[#c9a65e] transition">
            About Us
          </Link>

          <Link to="/contact" className="text-[#c8c1b7] text-xs tracking-wider hover:text-[#c9a65e] transition">
            Contact
          </Link>
        </nav>

        {/* COPYRIGHT */}
        <div className="text-center md:text-right">
          <h4 className="text-[#c9a65e] text-[10px] tracking-[2px] mb-2">
            LAHORE FLAGSHIP ATELIER
          </h4>

          <p className="text-[#888] text-[10px]">
            © 2026 Mahi's Clothing. All Rights Reserved.
          </p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
