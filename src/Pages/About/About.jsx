
function About() {
  return (
    <div className="bg-[#faf7f2]">

      {/* HERO SECTION */}
      <section className="bg-[#101010] text-center text-white min-h-[310px] md:min-h-[350px] flex flex-col items-center justify-center px-6 py-16">

        <p className="text-[#c9a65e] text-[10px] tracking-[4px] mb-4">
          OUR HERITAGE
        </p>

        <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl mb-4">
          The House of Mahi's
        </h1>

        <div className="w-14 h-[2px] bg-[#c9a65e] mb-5" />

        <p className="font-serif italic text-[#c9a65e] text-sm md:text-base max-w-xl leading-7">
          "Born from admiration, inspired by grace, and crafted for those who carry light wherever they walk."
        </p>
      </section>

      {/* OUR STORY */}
      <section className="max-w-5xl mx-auto px-6 md:px-10 py-16 md:py-20">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center">

          {/* LEFT CONTENT */}
          <div>
            <p className="text-[#ad8950] text-[10px] tracking-[4px] mb-4">
              THE INSPIRATION
            </p>

            <h2 className="font-serif text-2xl md:text-3xl text-[#292929] mb-5">
              A Tribute to Timeless Warmth
            </h2>

            <p className="text-gray-600 text-sm leading-7 mb-4">
              <strong className="text-[#292929]">Mahi's Clothing</strong> was founded with a singular vision: to capture the rare beauty of genuine elegance, warmth, and quiet confidence. Every silhouette, delicate embroidery, and flowing drape is a homage to the spirit of Mahi—a name that stands for brilliance, kindness, and unforgettable presence.
            </p>

            <p className="text-gray-600 text-sm leading-7">
              From luminous silk couture gowns to heirloom hand-embroidered ensembles, our atelier blends classic South Asian artistry with modern Parisian couture sensibilities.
            </p>
          </div>

          {/* RIGHT CARD */}
          <div className="bg-[#101010] text-center text-white rounded-xl px-7 py-9 md:px-8 shadow-xl border border-[#927746]/50">

            <div className="w-12 h-12 rounded-full border border-[#927746] flex items-center justify-center mx-auto mb-5 font-serif text-[#c9a65e] text-xl">
              M
            </div>

            <h3 className="font-serif text-xl mb-4">
              Bespoke Craftsmanship
            </h3>

            <p className="text-gray-300 text-xs leading-6 mb-6">
              Every piece is cut from hand-selected pure silks, organzas, and velvets, finished by master artisans who dedicate dozens of hours to each garment.
            </p>

            <div className="border-t border-[#927746]/40 pt-5 grid grid-cols-3 gap-3">

              <div>
                <h4 className="font-serif text-[#c9a65e] text-lg">
                  100%
                </h4>
                <p className="text-gray-400 text-[9px] tracking-wider mt-1">
                  PURE FABRICS
                </p>
              </div>

              <div>
                <h4 className="font-serif text-[#c9a65e] text-lg">
                  Atelier
                </h4>
                <p className="text-gray-400 text-[9px] tracking-wider mt-1">
                  HAND-FINISHED
                </p>
              </div>

              <div>
                <h4 className="font-serif text-[#c9a65e] text-lg">
                  Lahore
                </h4>
                <p className="text-gray-400 text-[9px] tracking-wider mt-1">
                  FLAGSHIP
                </p>
              </div>

            </div>
          </div>

        </div>
      </section>
    </div>
  );
}

export default About;
