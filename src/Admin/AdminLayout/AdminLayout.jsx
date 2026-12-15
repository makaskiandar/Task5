
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Store,
  LogOut,
  Menu,
  X,
   Package,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../../Context/AuthContext";

function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { name: "Dashboard", path: "/admin", icon: LayoutDashboard },
    { name: "My Products", path: "/admin/products", icon: Package },
    { name: "All Users", path: "/admin/users", icon: Users },
    { name: "All Orders", path: "/admin/orders", icon: ShoppingBag },
  ];

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const SidebarContent = () => (
    <>
      <div className="px-7 py-8 border-b border-white/10">
        <h1 className="font-serif text-2xl tracking-widest">MAHI'S</h1>
        <p className="text-[#d2b16f] text-[9px] tracking-[4px] mt-1">
          ADMIN ATELIER
        </p>
      </div>

      <div className="px-5 py-8 flex-1">
        <p className="text-[9px] tracking-[3px] text-gray-500 mb-5 px-3">
          MANAGEMENT
        </p>

        <nav className="space-y-2">
          {links.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end={path === "/admin"}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition ${
                  isActive
                    ? "bg-[#d2b16f] text-black font-semibold"
                    : "text-gray-400 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon size={18} />
              {name}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="border-t border-white/10 p-5">
        <div className="px-3 mb-5">
          <p className="text-white text-sm font-medium">
            {user?.name || "Administrator"}
          </p>
          <p className="text-gray-500 text-xs mt-1 break-all">
            {user?.email}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 text-gray-400 hover:text-red-400 text-sm transition w-full"
        >
          <LogOut size={17} />
          Log Out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f7f5f0] flex">
      {/* DESKTOP SIDEBAR */}
      <aside className="hidden md:flex w-[260px] bg-[#171717] text-white flex-col shrink-0">
        <SidebarContent />
      </aside>

      {/* MOBILE SIDEBAR */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[200] md:hidden">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-[280px] h-full bg-[#171717] text-white flex flex-col">
            <button
              onClick={() => setMobileOpen(false)}
              className="absolute right-4 top-5 text-gray-400"
            >
              <X size={22} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="flex-1 min-w-0">
        <header className="h-[75px] bg-white border-b border-[#eee8df] px-5 sm:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="md:hidden text-gray-700"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-[9px] tracking-[3px] text-[#ad8950]">
                MAHI'S CLOTHING
              </p>
              <h2 className="font-serif text-lg text-[#252525]">
                Administration
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Store size={16} />
            <span className="hidden sm:inline">Store Management</span>
          </div>
        </header>

        <main className="p-5 sm:p-8 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
