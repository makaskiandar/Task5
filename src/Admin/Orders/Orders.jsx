
import { useEffect, useMemo, useState } from "react";
import { Query } from "appwrite";
import {
  Search,
  ShoppingBag,
  Wallet,
  Clock,
  RefreshCw,
  ChevronDown,
  Package,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  X,
} from "lucide-react";

import {
  tablesDB,
  DATABASE_ID,
  ORDERS_TABLE_ID,
} from "../../lib/appwrite";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const statuses = [
    "Pending",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  const formatPrice = (price) =>
    `PKR ${Number(price || 0).toLocaleString("en-PK")}`;

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-PK", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getItems = (items) => {
    try {
      return JSON.parse(items || "[]");
    } catch {
      return [];
    }
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "delivered":
        return "bg-green-50 text-green-600";
      case "processing":
        return "bg-blue-50 text-blue-600";
      case "shipped":
        return "bg-purple-50 text-purple-600";
      case "cancelled":
        return "bg-red-50 text-red-600";
      default:
        return "bg-amber-50 text-amber-600";
    }
  };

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

        if (!response.rows.length) break;
      } while (allOrders.length < totalRows);

      setOrders(allOrders);
    } catch (err) {
      console.error("Orders loading error:", err);
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // UPDATE ORDER STATUS
  const updateStatus = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      const response = await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: ORDERS_TABLE_ID,
        rowId: orderId,
        data: {
          status: newStatus,
        },
      });

      setOrders((previous) =>
        previous.map((order) =>
          order.$id === orderId ? response : order
        )
      );

      setSelectedOrder((previous) =>
        previous?.$id === orderId ? response : previous
      );
    } catch (err) {
      console.error("Status update error:", err);
      setError(
        err.message ||
          "Unable to update order status. Check Appwrite permissions."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // FILTER ORDERS
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const term = search.toLowerCase();

      const matchesSearch =
        order.customerName?.toLowerCase().includes(term) ||
        order.customerEmail?.toLowerCase().includes(term) ||
        order.$id?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "All" ||
        order.status?.toLowerCase() === statusFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [orders, search, statusFilter]);

  const totalRevenue = orders.reduce(
    (sum, order) => sum + Number(order.total || 0),
    0
  );

  const pendingOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "pending"
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status?.toLowerCase() === "delivered"
  ).length;

  return (
    <div className="min-h-screen w-full bg-[#eaf0ff] p-4 sm:p-6 md:p-8 text-[#171923]">

      {/* PAGE TITLE */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            All Orders
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Track and manage your store orders.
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

      {/* STATISTICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center mb-4">
            <ShoppingBag size={19} />
          </div>
          <p className="text-sm text-gray-400">Total Orders</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : orders.length}
          </h2>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center mb-4">
            <Clock size={19} />
          </div>
          <p className="text-sm text-gray-400">Pending Orders</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : pendingOrders}
          </h2>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center mb-4">
            <Package size={19} />
          </div>
          <p className="text-sm text-gray-400">Delivered Orders</p>
          <h2 className="text-2xl font-bold mt-1">
            {loading ? "..." : deliveredOrders}
          </h2>
        </div>

        <div className="bg-white rounded-[20px] p-5 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center mb-4">
            <Wallet size={19} />
          </div>
          <p className="text-sm text-gray-400">Total Revenue</p>
          <h2 className="text-xl font-bold mt-1">
            {loading ? "..." : formatPrice(totalRevenue)}
          </h2>
        </div>
      </div>

      {/* ORDERS TABLE */}
      <div className="bg-white rounded-[22px] shadow-sm overflow-hidden">

        {/* SEARCH AND FILTER */}
        <div className="p-5 sm:p-6 border-b border-gray-100">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-bold text-base">Order Management</h2>
              <p className="text-xs text-gray-400 mt-1">
                {filteredOrders.length} orders found
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <div className="flex items-center gap-2 bg-[#f6f7fc] rounded-xl px-4 py-3 flex-1 sm:w-[240px]">
                <Search size={15} className="text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search orders..."
                  className="bg-transparent outline-none text-xs w-full"
                />
              </div>

              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none w-full bg-[#f6f7fc] rounded-xl px-4 py-3 pr-9 text-xs font-semibold outline-none cursor-pointer"
                >
                  <option value="All">All statuses</option>
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={14}
                  className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400"
                />
              </div>
            </div>
          </div>
        </div>

        {error && (
          <div className="m-5 rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* LOADING */}
        {loading ? (
          <div className="py-16 text-center text-sm text-gray-400">
            Loading orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="py-16 text-center">
            <ShoppingBag
              size={35}
              className="mx-auto text-gray-300 mb-3"
            />
            <p className="font-semibold text-sm">No orders found</p>
            <p className="text-xs text-gray-400 mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="hidden lg:block overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-[#f8f9ff] text-[11px] uppercase tracking-wider text-gray-400">
                  <tr>
                    <th className="px-6 py-4">Order / Customer</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Details</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredOrders.map((order) => (
                    <tr
                      key={order.$id}
                      className="hover:bg-[#fafaff] transition"
                    >
                      <td className="px-6 py-5">
                        <p className="text-sm font-semibold">
                          {order.customerName}
                        </p>
                        <p className="text-[10px] text-gray-400 mt-1">
                          #{order.$id}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {order.customerEmail}
                        </p>
                      </td>

                      <td className="px-6 py-5 text-xs text-gray-500">
                        {formatDate(order.$createdAt)}
                      </td>

                      <td className="px-6 py-5 text-sm font-bold">
                        {formatPrice(order.total)}
                      </td>

                      <td className="px-6 py-5">
                        <div className="relative inline-block">
                          <select
                            value={order.status || "Pending"}
                            disabled={updatingId === order.$id}
                            onChange={(e) =>
                              updateStatus(order.$id, e.target.value)
                            }
                            className={`appearance-none rounded-full px-3 py-2 pr-7 text-[10px] font-bold outline-none cursor-pointer disabled:opacity-50 ${getStatusStyle(order.status)}`}
                          >
                            {statuses.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                          <ChevronDown
                            size={12}
                            className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none"
                          />
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="text-xs font-semibold text-[#5965ee] hover:underline"
                        >
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE ORDER CARDS */}
            <div className="lg:hidden p-4 space-y-3">
              {filteredOrders.map((order) => (
                <div
                  key={order.$id}
                  className="border border-gray-100 rounded-2xl p-4"
                >
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm">
                        {order.customerName}
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-1 break-all">
                        #{order.$id}
                      </p>
                    </div>

                    <span
                      className={`h-fit rounded-full px-3 py-1.5 text-[10px] font-bold ${getStatusStyle(order.status)}`}
                    >
                      {order.status || "Pending"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-4">
                    <div>
                      <p className="text-[10px] text-gray-400">Amount</p>
                      <p className="text-sm font-bold">
                        {formatPrice(order.total)}
                      </p>
                    </div>

                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="text-xs font-semibold text-[#5965ee]"
                    >
                      View details
                    </button>
                  </div>

                  <div className="mt-4">
                    <label className="text-[10px] text-gray-400 block mb-2">
                      Update status
                    </label>
                    <select
                      value={order.status || "Pending"}
                      disabled={updatingId === order.$id}
                      onChange={(e) =>
                        updateStatus(order.$id, e.target.value)
                      }
                      className="w-full bg-[#f6f7fc] rounded-xl px-3 py-3 text-xs outline-none"
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* ORDER DETAILS MODAL */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="bg-white rounded-[24px] w-full max-w-[620px] max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="sticky top-0 bg-white z-10 flex justify-between items-center p-5 sm:p-6 border-b border-gray-100">
              <div>
                <h2 className="text-lg font-bold">Order Details</h2>
                <p className="text-[10px] text-gray-400 mt-1 break-all">
                  #{selectedOrder.$id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="w-9 h-9 rounded-full bg-[#f5f6fc] flex items-center justify-center hover:bg-gray-200"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-6">

              {/* CUSTOMER INFORMATION */}
              <div>
                <h3 className="font-bold text-sm mb-4">
                  Customer Information
                </h3>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center shrink-0">
                      <ShoppingBag size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400">Name</p>
                      <p className="text-xs font-semibold mt-1">
                        {selectedOrder.customerName || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center shrink-0">
                      <Mail size={16} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-gray-400">Email</p>
                      <p className="text-xs font-semibold mt-1 break-all">
                        {selectedOrder.customerEmail || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center shrink-0">
                      <Phone size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Phone</p>
                      <p className="text-xs font-semibold mt-1">
                        {selectedOrder.customerPhone || "—"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center shrink-0">
                      <CalendarDays size={16} />
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-400">Order Date</p>
                      <p className="text-xs font-semibold mt-1">
                        {formatDate(selectedOrder.$createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 items-start mt-4">
                  <div className="w-9 h-9 rounded-xl bg-[#f0f1ff] text-[#5965ee] flex items-center justify-center shrink-0">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-400">
                      Delivery Address
                    </p>
                    <p className="text-xs font-semibold mt-1">
                      {selectedOrder.deliveryAddress || "—"}
                    </p>
                  </div>
                </div>
              </div>

              {/* ORDERED PRODUCTS */}
              <div>
                <h3 className="font-bold text-sm mb-3">
                  Ordered Products
                </h3>

                <div className="rounded-2xl bg-[#f8f9ff] p-4 space-y-3">
                  {getItems(selectedOrder.items).length === 0 ? (
                    <p className="text-xs text-gray-400">
                      No product details available.
                    </p>
                  ) : (
                    getItems(selectedOrder.items).map((item, index) => (
                      <div
                        key={item.productId || index}
                        className="flex items-center justify-between gap-3 border-b border-gray-200 last:border-0 pb-3 last:pb-0"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-semibold">
                            {item.name || "Product"}
                          </p>
                          <p className="text-[10px] text-gray-400 mt-1">
                            Quantity: {item.quantity || 1}
                          </p>
                        </div>

                        <p className="text-xs font-bold shrink-0">
                          {formatPrice(
                            Number(item.price || 0) *
                              Number(item.quantity || 1)
                          )}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* TOTAL */}
              <div className="bg-[#f0f1ff] rounded-2xl p-4 flex justify-between items-center">
                <span className="text-sm font-semibold">
                  Order Total
                </span>
                <span className="text-lg font-bold text-[#5965ee]">
                  {formatPrice(selectedOrder.total)}
                </span>
              </div>

              {/* STATUS UPDATE */}
              <div>
                <label className="text-xs font-semibold block mb-2">
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.status || "Pending"}
                  disabled={updatingId === selectedOrder.$id}
                  onChange={(e) =>
                    updateStatus(selectedOrder.$id, e.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#5965ee] disabled:opacity-50"
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === selectedOrder.$id && (
                  <p className="text-[10px] text-gray-400 mt-2">
                    Updating order...
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
