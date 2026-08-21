import { useState } from "react";
import { Link } from "react-router-dom";
import { FiHeart, FiTrash2, FiShoppingCart, FiArrowLeft, FiCheck } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { useWishlist } from "../context/useWishlist";
import { useCart } from "../context/useCart";

const Wishlist = () => {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [busyId, setBusyId] = useState(null);
  const [movedId, setMovedId] = useState(null);
  const [error, setError] = useState("");

  const handleRemove = async (productId) => {
    setBusyId(productId);
    try {
      await removeFromWishlist(productId);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove item.");
    } finally {
      setBusyId(null);
    }
  };

  const handleMoveToCart = async (product) => {
    setBusyId(product._id);
    try {
      await addToCart(product._id, 1);
      setMovedId(product._id);
      setTimeout(() => setMovedId(null), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add to cart.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <Link to="/shop" className="inline-flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400 hover:text-brand-600 dark:hover:text-brand-400 mb-6">
          <FiArrowLeft size={16} /> Continue shopping
        </Link>

        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-1">My Favorites</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8 text-sm">{items.length} item{items.length === 1 ? "" : "s"} saved</p>

        {error && (
          <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-2">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading favorites...</p>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 dark:text-gray-600">
            <FiHeart size={32} />
            <p className="text-sm">You haven't added any favorites yet.</p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
            {items.map((item) => {
              const product = item.product;
              if (!product) return null;
              const outOfStock = product.stocks <= 0;
              const busy = busyId === product._id;
              return (
                <div
                  key={product._id}
                  className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg dark:hover:shadow-black/40 transition-all duration-300 overflow-hidden"
                >
                  <Link to={`/product/${product._id}`} className="relative aspect-square block overflow-hidden bg-gray-50 dark:bg-gray-800">
                    <img
                      src={product.images?.[0]?.url}
                      alt={product.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {outOfStock && (
                      <span className="absolute top-3 left-3 bg-gray-900/80 text-white text-[10px] font-semibold px-2 py-1 rounded-full">
                        Out of stock
                      </span>
                    )}
                  </Link>
                  <div className="p-4">
                    <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">{product.category}</p>
                    <Link
                      to={`/product/${product._id}`}
                      className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate mt-0.5 block hover:text-brand-600 dark:hover:text-brand-400"
                    >
                      {product.title}
                    </Link>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100 mt-2">${product.price}</p>

                    <div className="flex items-center gap-2 mt-3">
                      <button
                        onClick={() => handleMoveToCart(product)}
                        disabled={busy || outOfStock}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 hover:bg-brand-600 hover:text-white text-xs font-semibold px-3 py-2 rounded-full transition-colors disabled:opacity-40 disabled:hover:bg-brand-50 disabled:hover:text-brand-600 dark:disabled:hover:bg-brand-500/10 dark:disabled:hover:text-brand-400"
                      >
                        {movedId === product._id ? <FiCheck size={14} /> : <FiShoppingCart size={14} />}
                        {movedId === product._id ? "Added" : "Add to Cart"}
                      </button>
                      <button
                        onClick={() => handleRemove(product._id)}
                        disabled={busy}
                        aria-label="Remove from favorites"
                        className="w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors disabled:opacity-40"
                      >
                        <FiTrash2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default Wishlist;
