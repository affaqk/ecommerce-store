import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiPackage, FiChevronRight } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";

const statusStyles = {
  Processing: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Shipped: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Delivered: "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400",
  Cancelled: "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400",
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get("/orders/my-orders");
        setOrders(data.orders || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-8">My Orders</h1>

        {error && (
          <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 dark:text-gray-600">
            <FiPackage size={32} />
            <p className="text-sm">You haven't placed any orders yet.</p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="flex items-center justify-between bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-5 hover:shadow-md dark:hover:shadow-black/30 transition-shadow"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">Order #{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {new Date(order.createdAt).toLocaleDateString()} · {order.items.length} item
                    {order.items.length !== 1 ? "s" : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[order.status] || "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}
                  >
                    {order.status === "Cancelled" ? "Rejected" : order.status}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">${order.totalAmount.toFixed(2)}</span>
                  <FiChevronRight className="text-gray-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Orders;
