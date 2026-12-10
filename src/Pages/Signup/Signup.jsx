
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

function Signup() {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await signup(name, email, password);
      navigate("/");
    } catch (err) {
      setError(err.message || "Account creation failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-[80vh] bg-[#faf7f2] flex items-center justify-center px-5 py-16">

      <div className="w-full max-w-md bg-white p-8 md:p-10 rounded-xl shadow-lg border border-[#e9e0d3]">

        <div className="text-center mb-9">
          <p className="text-[#b18b4b] text-[11px] tracking-[4px] mb-3">
            MAISON DE COUTURE
          </p>

          <h1 className="font-serif text-4xl text-[#222]">
            Join Mahi's
          </h1>

          <p className="text-gray-500 text-sm mt-3">
            Create an account and enjoy an exclusive 10% discount.
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-5">

          <div>
            <label className="block text-xs tracking-wider text-gray-700 mb-2">
              FULL NAME
            </label>

            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full border border-[#ddd4c7] px-4 py-3 text-sm outline-none focus:border-[#b18b4b] transition"
            />
          </div>

          <div>
            <label className="block text-xs tracking-wider text-gray-700 mb-2">
              EMAIL ADDRESS
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full border border-[#ddd4c7] px-4 py-3 text-sm outline-none focus:border-[#b18b4b] transition"
            />
          </div>

          <div>
            <label className="block text-xs tracking-wider text-gray-700 mb-2">
              PASSWORD
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password (min. 8 characters)"
                className="w-full border border-[#ddd4c7] px-4 py-3 pr-12 text-sm outline-none focus:border-[#b18b4b] transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p className="bg-red-50 text-red-600 text-sm p-3 rounded">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c9a65e] text-black py-4 text-xs tracking-[3px] font-bold hover:bg-[#b18b4b] transition disabled:opacity-60"
          >
            {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT"}
          </button>

        </form>

        <div className="text-center mt-7">
          <p className="text-gray-500 text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-[#a47d3e] font-semibold hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </section>
  );
}

export default Signup;
