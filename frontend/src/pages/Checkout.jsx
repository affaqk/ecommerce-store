import { useState } from "react";
import { useNavigate, Navigate } from "react-router-dom";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../api/axios";
import { useCart } from "../context/useCart";
import { useTheme } from "../context/useTheme";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);

const emptyShipping = {
  fullName: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  phone: "",
};

const getCardElementOptions = (theme) => ({
  style: {
    base: {
      fontSize: "14px",
      color: theme === "dark" ? "#f3f4f6" : "#111827",
      "::placeholder": { color: theme === "dark" ? "#6b7280" : "#9ca3af" },
    },
    invalid: {
      color: "#dc2626",
    },
  },
});

const inputClass =
  "w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500";
const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1";

const CheckoutForm = ({ items, subtotal }) => {
  const navigate = useNavigate();
  const stripe = useStripe();
  const elements = useElements();
  const { refreshCart } = useCart();
  const { theme } = useTheme();
  const [shipping, setShipping] = useState(emptyShipping);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setShipping({ ...shipping, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;

    setError("");
    setSubmitting(true);
    try {
      const { data: intentData } = await api.post("/payment/create-payment-intent");

      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        intentData.clientSecret,
        {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: shipping.fullName,
              phone: shipping.phone,
              address: {
                line1: shipping.address,
                city: shipping.city,
                state: shipping.state,
                postal_code: shipping.pincode,
              },
            },
          },
        }
      );

      if (stripeError) {
        setError(stripeError.message || "Payment failed. Please check your card details.");
        return;
      }

      if (paymentIntent.status !== "succeeded") {
        setError("Payment was not completed. Please try again.");
        return;
      }

      const { data } = await api.post("/orders/create-order", {
        shippingInfo: shipping,
        paymentIntentId: paymentIntent.id,
      });
      await refreshCart();
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {error && (
        <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-2">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">Shipping Information</h2>

          <div>
            <label className={labelClass}>Full name</label>
            <input type="text" name="fullName" required value={shipping.fullName} onChange={handleChange} className={inputClass} />
          </div>

          <div>
            <label className={labelClass}>Address</label>
            <input type="text" name="address" required value={shipping.address} onChange={handleChange} className={inputClass} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>City</label>
              <input type="text" name="city" required value={shipping.city} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>State</label>
              <input type="text" name="state" required value={shipping.state} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Pincode</label>
              <input type="text" name="pincode" required value={shipping.pincode} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Phone</label>
              <input type="tel" name="phone" required value={shipping.phone} onChange={handleChange} className={inputClass} />
            </div>
          </div>

          <h2 className="font-semibold text-gray-900 dark:text-gray-100 pt-2">Payment</h2>
          <div className="w-full border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg px-3 py-3 focus-within:ring-2 focus-within:ring-brand-500 focus-within:border-brand-500">
            <CardElement options={getCardElementOptions(theme)} />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400">Your card is charged securely via Stripe.</p>

          <button
            type="submit"
            disabled={submitting || !stripe}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white font-semibold py-3 rounded-full transition-colors"
          >
            {submitting ? "Processing payment..." : `Pay & Place Order · $${subtotal.toFixed(2)}`}
          </button>
        </form>

        <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 h-fit space-y-3 transition-colors">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">Order Summary</h2>
          {items.map((item) => (
            <div key={item._id} className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
              <span className="truncate pr-2">
                {item.product.title} × {item.quantity}
              </span>
              <span className="shrink-0">${(item.product.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex items-center justify-between font-semibold text-gray-900 dark:text-gray-100">
            <span>Total</span>
            <span>${subtotal.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </>
  );
};

const Checkout = () => {
  const { items, subtotal, loading } = useCart();

  if (!loading && items.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-8">Checkout</h1>

        {!loading && items.length > 0 && (
          <Elements stripe={stripePromise}>
            <CheckoutForm items={items} subtotal={subtotal} />
          </Elements>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Checkout;
