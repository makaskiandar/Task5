
import { useState } from "react";
import { MapPin, Mail, Phone, CheckCircle } from "lucide-react";

function Contact() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    e.currentTarget.reset();
  };

  return (
    <section className="bg-[#faf7f2] min-h-[75vh] px-5 py-16 md:py-20">

      {/* PAGE HEADING */}
      <div className="text-center mb-12">
        <p className="text-[#ad8950] text-[10px] tracking-[4px] mb-3">
          PRIVATE CONCIERGE
        </p>

        <h1 className="font-serif text-4xl md:text-5xl text-[#292929]">
          Contact Us
        </h1>

        <div className="w-14 h-[2px] bg-[#c9a65e] mx-auto mt-5" />
      </div>

      {/* CONTACT CARD */}
      <div className="max-w-[1000px] mx-auto bg-white rounded-xl overflow-hidden shadow-xl border border-[#eee5d9] grid grid-cols-1 md:grid-cols-[0.85fr_1.25fr]">

        {/* LEFT INFORMATION PANEL */}
        <div className="bg-[#101010] text-white p-8 md:p-10 flex flex-col justify-between min-h-[400px]">

          <div>
            <h2 className="font-serif text-xl text-[#c9a65e] mb-3">
              Mahi's Atelier
            </h2>

            <p className="text-gray-300 text-xs leading-6 max-w-[260px]">
              For bespoke appointments, sizing inquiries, or private orders, reach our concierge.
            </p>
          </div>

          <div className="flex flex-col gap-6 mt-12">

            <div className="flex items-center gap-3">
              <MapPin size={15} className="text-[#c9a65e] shrink-0" />
              <span className="text-gray-300 text-xs">
                Garden Town, Lahore, Pakistan
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Mail size={15} className="text-[#c9a65e] shrink-0" />
              <span className="text-gray-300 text-xs break-all">
                concierge@mahisclothing.com
              </span>
            </div>

            <div className="flex items-center gap-3">
              <Phone size={15} className="text-[#c9a65e] shrink-0" />
              <span className="text-gray-300 text-xs">
                +92 300 555 0198
              </span>
            </div>

          </div>
        </div>

        {/* RIGHT FORM */}
        <div className="p-7 md:p-10">

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-[10px] tracking-[2px] text-gray-600 mb-2">
                YOUR NAME
              </label>

              <input
                type="text"
                required
                placeholder="Enter your full name"
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm outline-none focus:border-[#c9a65e] transition"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[2px] text-gray-600 mb-2">
                EMAIL ADDRESS
              </label>

              <input
                type="email"
                required
                placeholder="you@example.com"
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm outline-none focus:border-[#c9a65e] transition"
              />
            </div>

            <div>
              <label className="block text-[10px] tracking-[2px] text-gray-600 mb-2">
                MESSAGE
              </label>

              <textarea
                required
                rows="4"
                placeholder="How may we assist you?"
                className="w-full border border-gray-300 rounded-lg px-3 py-3 text-sm outline-none focus:border-[#c9a65e] transition resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#c9a65e] text-black py-4 rounded-lg text-[10px] font-bold tracking-[3px] hover:bg-[#b18e4b] transition"
            >
              SEND INQUIRY
            </button>

            {/* GREEN SUCCESS MESSAGE */}
            {submitted && (
              <div className="bg-green-100 border border-green-300 text-green-800 rounded-lg px-4 py-4 flex items-start gap-3">

                <CheckCircle size={20} className="shrink-0 mt-0.5" />

                <div>
                  <p className="font-semibold text-sm">
                    Thank you for contacting us!
                  </p>

                  <p className="text-xs mt-1 leading-5">
                    Your inquiry has been received. We appreciate your interest in Mahi's Clothing and look forward to assisting you.
                  </p>
                </div>

              </div>
            )}

          </form>
        </div>

      </div>
    </section>
  );
}

export default Contact;
