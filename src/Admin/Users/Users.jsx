
import { useEffect, useMemo, useState } from "react";
import { Query } from "appwrite";
import {
  Search,
   Users as UsersIcon,
  ShoppingBag,
  Wallet,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  CircleUserRound,
} from "lucide-react";

import {
  tablesDB,
  DATABASE_ID,
  ORDERS_TABLE_ID,
} from "../../lib/appwrite";

const Users = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const formatPrice = (price) =>
    `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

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

        if (!response.rows.length) break;
      } while (allOrders.length < totalRows);

      setOrders(allOrders);
    } catch (err) {
      console.error("Users loading error:", err);
      setError(err.message || "Unable to load customer information.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // GROUP ORDERS BY CUSTOMER
  const customers = useMemo(() => {
    const customerMap = new Map();

    orders.forEach((order) => {
      const key = order.customerEmail || order.userId;

      if (!key) return;

      if (!customerMap.has(key)) {
        customerMap.set(key, {
          id: key,
          name: order.customerName || "Unknown customer",
          email: order.customerEmail || "—",
          phone: order.customerPhone || "—",
          address: order.deliveryAddress || "—",
          userId: order.userId,
          orders: 0,
          totalSpent: 0,
          lastOrder: order.$createdAt,
        });
      }

      const customer = customerMap.get(key);

      customer.orders += 1;
      customer.totalSpent += Number(order.total || 0);

      if (
        new Date(order.$createdAt) > new Date(customer.lastOrder)
      ) {
        customer.lastOrder = order.$createdAt;
        customer.name = order.customerName || customer.name;
        customer.phone = order.customerPhone || customer.phone;
        customer.address = order.deliveryAddress || customer.address;
      }
    });

    return [...customerMap.values()];
  }, [orders]);

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      customer.name.toLowerCase().includes(term) ||
      customer.email.toLowerCase().includes(term) ||
      customer.phone.toLowerCase().includes(term) ||
      customer.address.toLowerCase().includes(term)
    );
  });

  const totalSpent = customers.reduce(
    (sum, customer) => sum + customer.totalSpent,
    0
  );

  return (
    <div className="min-h-screen w-full bg-[#eaf0ff] p-4 sm:p-6 md:p-8 text-[#171923]">

      {/* PAGE TITLE */}
      <div className="flex flex-wrap justify-between items-center gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            All User Info
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage and view your store customers.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 bg-white px-4 py-3 rounded-xl shadow-sm text-sm font-semibold hover:text-[#5965ee] transition"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center mb-4">
            <UsersIcon size={20} />
          </div>
          <p className="text-sm text-gray-400">Total Customers</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : customers.length}
          </h2>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center mb-4">
            <ShoppingBag size={20} />
          </div>
          <p className="text-sm text-gray-400">Total Orders</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : orders.length}
          </h2>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center mb-4">
            <Wallet size={20} />
          </div>
          <p className="text-sm text-gray-400">Customer Spending</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : formatPrice(totalSpent)}
          </h2>
        </div>
      </div>

      {/* CUSTOMER TABLE */}
      <div className="bg-white rounded-[22px] shadow-sm overflow-hidden">

        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 border-b border-gray-100">
          <div>
            <h2 className="font-bold text-base">Customer Directory</h2>
            <p className="text-xs text-gray-400 mt-1">
              {customers.length} customers found
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#f6f7fc] rounded-xl px-4 py-3 w-full sm:w-[280px]">
            <Search size={16} className="text-gray-400 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customers..."
              className="bg-transparent outline-none text-xs w-full"
            />
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            Loading customer information...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="py-16 text-center">
            <CircleUserRound
              size={35}
              className="mx-auto text-gray-300 mb-3"
            />
            <p className="font-semibold text-sm">No customers found</p>
            <p className="text-xs text-gray-400 mt-1">
              Try another search or check back after an order is placed.
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f8f9ff] text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Customer</th>
                    <th className="px-6 py-4">Phone</th>
                    <th className="px-6 py-4">Address</th>
                    <th className="px-6 py-4">Orders</th>
                    <th className="px-6 py-4">Total Spent</th>
                    <th className="px-6 py-4">Last Order</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredCustomers.map((customer) => (
                    <tr key={customer.id} className="hover:bg-[#fafaff] transition">
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-[#f0f1ff] flex items-center justify-center text-[#5965ee] shrink-0">
                            <CircleUserRound size={19} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">
                              {customer.name}
                            </p>
                            <p className="text-xs text-gray-400">
                              {customer.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5 text-xs text-gray-600">
                        {customer.phone}
                      </td>

                      <td className="px-6 py-5 text-xs text-gray-600 max-w-[190px]">
                        <p className="truncate">{customer.address}</p>
                      </td>

                      <td className="px-6 py-5">
                        <span className="bg-[#f0f1ff] text-[#5965ee] px-3 py-1.5 rounded-lg text-xs font-semibold">
                          {customer.orders}
                        </span>
                      </td>

                      <td className="px-6 py-5 text-sm font-bold">
                        {formatPrice(customer.totalSpent)}
                      </td>

                      <td className="px-6 py-5 text-xs text-gray-500">
                        {formatDate(customer.lastOrder)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CUSTOMER CARDS */}
            <div className="lg:hidden p-4 space-y-3">
              {filteredCustomers.map((customer) => (
                <div
                  key={customer.id}
                  className="border border-gray-100 rounded-2xl p-4"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-full bg-[#f0f1ff] flex items-center justify-center text-[#5965ee]">
                      <CircleUserRound size={21} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm">
                        {customer.name}
                      </h3>
                      <p className="text-xs text-gray-400 break-all">
                        {customer.email}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 text-xs text-gray-500">
                    <p className="flex items-center gap-2">
                      <Phone size={14} /> {customer.phone}
                    </p>
                    <p className="flex items-start gap-2">
                      <MapPin size={14} className="shrink-0" />
                      {customer.address}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-[10px] text-gray-400">Orders</p>
                      <p className="font-bold text-sm">{customer.orders}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Spent</p>
                      <p className="font-bold text-xs">
                        {formatPrice(customer.totalSpent)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Last order</p>
                      <p className="font-semibold text-xs">
                        {formatDate(customer.lastOrder)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Users;
