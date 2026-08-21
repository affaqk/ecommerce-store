import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiCheckCircle } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";

const statusStyles = {
  Processing: "bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400",
  Shipped: "bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400",
  Delivered: "bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400",
  Cancelled: "bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400",
};

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/order-detail/${id}`);
        setOrder(data.order);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load order.");
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6">
          <FiArrowLeft size={16} /> Back to orders
        </Link>

        {loading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading order...</p>
        ) : error ? (
          <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-3 max-w-md">
            {error}
          </div>
        ) : order ? (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-green-50 dark:bg-green-500/10 border border-green-100 dark:border-green-500/20 rounded-2xl p-5 flex items-center gap-3">
              <FiCheckCircle className="text-green-600 dark:text-green-400 shrink-0" size={24} />
              <div>
                <p className="font-semibold text-green-800 dark:text-green-400">Order placed successfully</p>
                <p className="text-sm text-green-700 dark:text-green-500">Order #{order._id.slice(-8).toUpperCase()}</p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 dark:text-gray-100">Order Status</h2>
                <span
                  className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyles[order.status] || "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400"}`}
                >
                  {order.status === "Cancelled" ? "Rejected" : order.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Placed on {new Date(order.createdAt).toLocaleString()}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Payment:{" "}
                <span className={order.isPaid ? "text-green-600 dark:text-green-400 font-medium" : "text-amber-600 dark:text-amber-400 font-medium"}>
                  {order.isPaid ? "Paid" : "Unpaid"}
                </span>
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 transition-colors">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-4">Items</h2>
              <div className="space-y-3">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-sm">
                    <span className="text-gray-700 dark:text-gray-300">
                      {item.title} × {item.quantity}
                    </span>
                    <span className="font-medium text-gray-900 dark:text-gray-100">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-gray-100 dark:border-gray-800 mt-4 pt-4 flex items-center justify-between font-semibold text-gray-900 dark:text-gray-100">
                <span>Total</span>
                <span>${order.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl shadow-sm p-6 transition-colors">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">Shipping Information</h2>
              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                <p className="text-gray-900 dark:text-gray-100 font-medium">{order.shippingInfo.fullName}</p>
                <p>{order.shippingInfo.address}</p>
                <p>
                  {order.shippingInfo.city}, {order.shippingInfo.state} {order.shippingInfo.pincode}
                </p>
                <p>{order.shippingInfo.phone}</p>
              </div>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
};

export default OrderDetail;
