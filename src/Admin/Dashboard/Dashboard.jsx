
import { useEffect, useMemo, useState } from "react";
import { Query } from "appwrite";
import { useNavigate } from "react-router-dom";
import {
  ShoppingBag,
  Wallet,
  Search,
  Check,
  Lock,
  ChevronRight,
  Crown,
  Shirt,
  CircleUserRound,
  RefreshCw,
} from "lucide-react";
import BannerManager from "../BannerManager/BannerManager";
import { useProducts } from "../../Context/ProductContext";

import {
  tablesDB,
  DATABASE_ID,
  ORDERS_TABLE_ID,
} from "../../lib/appwrite";

const Dashboard = () => {
  const navigate = useNavigate();
  const { products } = useProducts();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const formatPrice = (price) =>
    `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

  // FETCH ALL ORDERS
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError("");

      let allOrders = [];
      let offset = 0;
      let totalRows = 0;

      do {
        const response = await tablesDB.listRows({
          databaseId: DATABASE_ID,
          tableId: ORDERS_TABLE_ID,
          queries: [
            Query.limit(100),
            Query.offset(offset),
            Query.orderDesc("$createdAt"),
          ],
        });

        allOrders = [...allOrders, ...response.rows];
        totalRows = response.total;
        offset += response.rows.length;

        if (response.rows.length === 0) break;
      } while (allOrders.length < totalRows);

      setOrders(allOrders);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UNIQUE CUSTOMERS
  const customers = useMemo(() => {
    const uniqueCustomers = new Map();

    orders.forEach((order) => {
      const key = order.customerEmail || order.userId;

      if (key && !uniqueCustomers.has(key)) {
        uniqueCustomers.set(key, order);
      }
    });

    return [...uniqueCustomers.values()];
  }, [orders]);

  // DASHBOARD STATISTICS
  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const totalProductsOrdered = orders.reduce((sum, order) => {
    try {
      const items = JSON.parse(order.items || "[]");

      return (
        sum +
        items.reduce(
          (itemSum, item) => itemSum + Number(item.quantity || 0),
          0
        )
      );
    } catch {
      return sum;
    }
  }, 0);

  const averageOrder =
    orders.length > 0 ? totalRevenue / orders.length : 0;

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  const fulfillment =
    orders.length > 0
      ? Math.round((deliveredOrders / orders.length) * 100)
      : 0;

  // WEEKLY ORDERS
  const weeklyData = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

    const monday = new Date(today);
    monday.setDate(today.getDate() + mondayOffset);
    monday.setHours(0, 0, 0, 0);

    const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

    return days.map((day, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);

      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);

      const count = orders.filter((order) => {
        const created = new Date(order.$createdAt);
        return created >= date && created < nextDate;
      }).length;

      return {
        day,
        count,
        active: date.toDateString() === today.toDateString(),
      };
    });
  }, [orders]);

  const maxWeeklyOrders = Math.max(
    4,
    ...weeklyData.map((item) => item.count)
  );

  // SEARCH
  const filteredOrders = orders.filter((order) => {
    const searchText = search.toLowerCase();

    return (
      order.customerName?.toLowerCase().includes(searchText) ||
      order.customerEmail?.toLowerCase().includes(searchText) ||
      order.status?.toLowerCase().includes(searchText) ||
      order.$id?.toLowerCase().includes(searchText)
    );
  });

  const recentCustomers = customers.slice(0, 3);
  const latestOrders = filteredOrders.slice(0, 3);

  return (
    <div className="w-full min-h-screen bg-[#eaf0ff] p-4 sm:p-6 md:p-8 font-sans text-[#171923]">

      {/* ERROR */}
      {error && (
        <div className="mb-5 rounded-xl bg-red-50 border border-red-100 p-3 text-xs text-red-600">
          {error}
        </div>
      )}
     

      {/* TOP STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-[19px] p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] flex items-center justify-center">
            <Wallet size={19} className="text-[#5965ee]" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Total Revenue</p>
            <h2 className="text-xl font-bold">
              {loading ? "..." : formatPrice(totalRevenue)}
            </h2>
          </div>
        </div>

        <div className="bg-white rounded-[19px] p-5 shadow-sm flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] flex items-center justify-center">
            <ShoppingBag size={19} className="text-[#5965ee]" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Total Orders</p>
            <h2 className="text-xl font-bold">
              {loading ? "..." : orders.length}
            </h2>
          </div>
        </div>
      </div>

      {/* SEARCH AND REFRESH */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex items-center gap-2 bg-white rounded-xl px-4 py-3 flex-1 shadow-sm">
          <Search size={15} className="text-gray-400 shrink-0" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users or orders..."
            className="bg-transparent outline-none text-xs w-full"
          />
        </div>

        <button
          onClick={fetchOrders}
          title="Refresh dashboard"
          className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center hover:text-[#5965ee]"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
        </button>
      </div>

      {/* DASHBOARD GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_244px] gap-5">

        {/* LEFT SECTION */}
        <section className="min-w-0">

          <div className="flex items-center justify-between mb-4">
            <h2 className="text-[14px] font-bold">Store activity</h2>

            <button
              onClick={() => navigate("/admin/orders")}
              className="text-[10px] text-gray-400 flex items-center gap-1 hover:text-[#5965ee]"
            >
              See all <ChevronRight size={12} />
            </button>
          </div>

          {/* ACTIVITY CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-[1.3fr_1fr] gap-4">

            {/* WEEKLY CHART */}
            <div className="bg-white rounded-[19px] p-4 shadow-sm min-h-[214px]">
              <div className="flex justify-between items-center mb-6 gap-2">
                <p className="text-[10px] text-gray-500">
                  Weekly Orders Overview
                </p>

                <span className="text-[9px] font-semibold text-[#6572ee] bg-[#f0f1ff] px-2 py-1 rounded-lg whitespace-nowrap">
                  {weeklyData.find((day) => day.active)?.day}:{" "}
                  {weeklyData.find((day) => day.active)?.count || 0} orders
                </span>
              </div>

              <div className="flex h-[132px]">
                <div className="flex flex-col justify-between text-[9px] text-gray-400 pr-3 pb-5">
                  <span>{maxWeeklyOrders}</span>
                  <span>{Math.ceil(maxWeeklyOrders * 0.75)}</span>
                  <span>{Math.ceil(maxWeeklyOrders * 0.5)}</span>
                  <span>0</span>
                </div>

                <div className="flex-1 flex justify-between items-end gap-2 border-b border-gray-100 pb-0">
                  {weeklyData.map((item) => (
                    <div
                      key={item.day}
                      className="flex-1 h-full flex flex-col justify-end items-center gap-2"
                    >
                      <div
                        style={{
                          height: `${Math.max(
                            5,
                            (item.count / maxWeeklyOrders) * 100
                          )}%`,
                        }}
                        title={`${item.count} orders`}
                        className={`w-full max-w-[25px] rounded-t-xl transition-all ${item.active
                            ? "bg-gradient-to-t from-[#4b56ed] to-[#737bff] shadow-md"
                            : "bg-[#f5f6fc]"
                          }`}
                      />

                      <span
                        className={`text-[9px] ${item.active
                            ? "font-bold text-gray-600"
                            : "text-gray-400"
                          }`}
                      >
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* CUSTOMERS AND ORDERS */}
            <div className="flex flex-col gap-3">

              <button
                onClick={() => navigate("/admin/users")}
                className="text-left bg-white rounded-[19px] p-4 shadow-sm flex-1 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[9px] text-gray-500 bg-gray-100 rounded-lg px-3 py-1">
                    Customers
                  </span>

                  <div className="w-6 h-6 bg-[#151923] rounded-lg flex items-center justify-center text-white">
                    <Check size={14} />
                  </div>
                </div>

                <h3 className="text-[13px] font-bold">
                  {loading ? "..." : `${customers.length} Customers`}
                </h3>

                <p className="text-[9px] text-gray-400 mt-1">
                  Unique customers with orders
                </p>
              </button>

              <button
                onClick={() => navigate("/admin/orders")}
                className="text-left bg-white rounded-[19px] p-4 shadow-sm flex-1 hover:shadow-md transition"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[9px] text-white bg-[#5965ee] rounded-full px-3 py-1">
                    Orders
                  </span>
                  <Lock size={13} className="text-gray-500" />
                </div>

                <h3 className="text-[13px] font-bold">
                  {loading ? "..." : `${totalProductsOrdered} Products Ordered`}
                </h3>

                <p className="text-[9px] text-gray-400 mt-1">
                  Click to inspect orders
                </p>
              </button>
            </div>
          </div>

          {/* RECENT CUSTOMERS */}
          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[14px] font-bold">Recent customers</h2>

              <button
                onClick={() => navigate("/admin/users")}
                className="text-[10px] text-gray-400 flex items-center gap-1 hover:text-[#5965ee]"
              >
                See all <ChevronRight size={12} />
              </button>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl shadow-sm px-4 py-4 text-[10px] text-gray-400">
                Loading customers...
              </div>
            ) : recentCustomers.length === 0 ? (
              <div className="bg-white rounded-2xl shadow-sm w-fit px-4 py-3 flex items-center gap-3">
                <span className="text-[15px]">😕</span>
                <p className="text-[10px] text-gray-500">No customers yet</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {recentCustomers.map((customer) => (
                  <div
                    key={customer.$id}
                    className="bg-white rounded-2xl shadow-sm px-4 py-3 flex items-center gap-3 min-w-[190px]"
                  >
                    <div className="w-8 h-8 rounded-full bg-[#f0f1ff] flex items-center justify-center">
                      <CircleUserRound size={17} className="text-[#5965ee]" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold truncate">
                        {customer.customerName}
                      </p>
                      <p className="text-[9px] text-gray-400 truncate">
                        {customer.customerEmail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* STORE METRICS */}
          <div className="mt-7">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-[14px] font-bold">Store metrics</h2>
              <span className="text-[9px] text-gray-400">Live Sync</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

              <div
                className="rounded-[17px] p-4 bg-white shadow-sm border border-gray-100"
                style={{
                  backgroundImage:
                    "linear-gradient(#edf0f8 1px, transparent 1px), linear-gradient(90deg, #edf0f8 1px, transparent 1px)",
                  backgroundSize: "13px 13px",
                }}
              >
                <p className="text-[9px] font-medium">Catalog</p>
                <h3 className="text-[18px] font-bold mt-3">
                  {products?.length ?? 0} Products
                </h3>
                <p className="text-[9px] text-gray-400 mt-1">
                  Active couture pieces
                </p>
              </div>

              <div
                className="rounded-[17px] p-4 bg-white shadow-sm border border-gray-100"
                style={{
                  backgroundImage:
                    "linear-gradient(#edf0f8 1px, transparent 1px), linear-gradient(90deg, #edf0f8 1px, transparent 1px)",
                  backgroundSize: "13px 13px",
                }}
              >
                <p className="text-[9px] font-medium">Avg. Order</p>
                <h3 className="text-[18px] font-bold mt-3">
                  {loading ? "..." : formatPrice(averageOrder)}
                </h3>
                <p className="text-[9px] text-gray-400 mt-1">
                  Per checkout basket
                </p>
              </div>

              <div
                className="rounded-[17px] p-4 bg-white shadow-sm border border-gray-100"
                style={{
                  backgroundImage:
                    "linear-gradient(#edf0f8 1px, transparent 1px), linear-gradient(90deg, #edf0f8 1px, transparent 1px)",
                  backgroundSize: "13px 13px",
                }}
              >
                <p className="text-[9px] font-medium">Database</p>
                <h3 className="text-[17px] font-bold text-[#5965ed] mt-3">
                  Appwrite Cloud
                </h3>
                <p className="text-[9px] text-gray-400 mt-1">
                  Connected database
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* RIGHT SECTION */}
        <aside className="flex flex-col gap-5">

          {/* PROMO BANNER */}
          <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-br from-[#4858ef] to-[#7546db] text-white p-5 min-h-[122px] shadow-lg shadow-indigo-100">
            <div className="relative z-10 max-w-[145px]">
              <h3 className="text-[12px] font-bold leading-4">
                Track Mahi's Couture Orders!
              </h3>

              <button
                onClick={() => navigate("/admin/orders")}
                className="mt-3 bg-[#101529] text-white rounded-full px-4 py-2 text-[9px] font-semibold hover:bg-black transition"
              >
                View orders
              </button>
            </div>

            <div className="absolute right-3 top-4 w-[105px] h-[95px] flex items-center justify-center">
              <Crown
                size={35}
                className="absolute top-0 right-3 text-[#f9d779] rotate-12"
              />

              <div className="absolute bottom-2 right-4 w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm rotate-12 flex items-center justify-center">
                <ShoppingBag size={26} className="text-white" />
              </div>

              <div className="absolute bottom-1 left-2 w-9 h-9 rounded-lg bg-[#a88aff]/70 -rotate-12 flex items-center justify-center">
                <Shirt size={20} className="text-white" />
              </div>

              <div className="absolute top-8 right-0 w-5 h-5 rounded-full bg-[#f9d779]" />
            </div>
          </div>

          {/* ORDER FULFILLMENT */}
          <div className="bg-white rounded-[19px] p-4 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="text-[11px] font-bold mb-1">
                Order Fulfillment
              </h3>
              <p className="text-[9px] text-gray-400">
                Based on delivered orders
              </p>
              <p className="text-[9px] text-gray-500 mt-2">
                Store: Mahi's Clothing
              </p>
            </div>

            <div
              className="w-[55px] h-[55px] rounded-full flex items-center justify-center"
              style={{
                background: `conic-gradient(#5965ee ${fulfillment}%, #f0f1f7 0)`,
              }}
            >
              <div className="w-[43px] h-[43px] rounded-full bg-white flex items-center justify-center">
                <span className="text-[12px] font-bold">
                  {loading ? "..." : `${fulfillment}%`}
                </span>
              </div>
            </div>
          </div>

          {/* LATEST ORDERS */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[13px] font-bold">Latest orders</h2>

              <button
                onClick={() => navigate("/admin/orders")}
                className="text-[9px] text-gray-400 flex items-center gap-1 hover:text-[#5965ee]"
              >
                All orders <ChevronRight size={12} />
              </button>
            </div>

            <div className="bg-white rounded-[18px] min-h-[90px] shadow-sm p-3">
              {loading ? (
                <p className="text-[10px] text-gray-400 text-center py-5">
                  Loading orders...
                </p>
              ) : latestOrders.length === 0 ? (
                <div className="flex flex-col items-center justify-center gap-2 py-4">
                  <div className="w-9 h-9 rounded-xl bg-gray-50 flex items-center justify-center">
                    <ShoppingBag size={20} className="text-[#5c60dd]" />
                  </div>
                  <p className="text-[10px] font-semibold">
                    No orders found 😕
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {latestOrders.map((order) => (
                    <button
                      key={order.$id}
                      onClick={() => navigate("/admin/orders")}
                      className="w-full flex items-center justify-between gap-2 text-left border-b border-gray-100 last:border-0 pb-3 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold truncate">
                          {order.customerName}
                        </p>
                        <p className="text-[9px] text-gray-400 mt-1">
                          {new Date(order.$createdAt).toLocaleDateString("en-PK")}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-[10px] font-bold">
                          {formatPrice(order.total)}
                        </p>
                        <p className="text-[8px] text-[#5965ee] mt-1">
                          {order.status}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </aside>
         {/* STOREFRONT BANNER MANAGER */}
<div className="mb-6">
  <BannerManager />
</div>
      </div>
    </div>
  );
};

export default Dashboard;
