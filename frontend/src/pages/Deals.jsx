import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiZap, FiTrendingDown, FiTag } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import api from "../api/axios";

const Deals = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get("/products/get-all-products");
        setProducts(data.products || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load deals.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const bestPrices = useMemo(
    () => [...products].filter((p) => p.stocks > 0).sort((a, b) => a.price - b.price).slice(0, 8),
    [products]
  );

  const lowStock = useMemo(
    () => products.filter((p) => p.stocks > 0 && p.stocks <= 5).slice(0, 8),
    [products]
  );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 w-full">
        <section className="bg-gradient-to-r from-brand-600 to-orange-500 dark:from-brand-700 dark:to-orange-700">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-white text-xs font-semibold px-3 py-1 rounded-full">
              <FiZap size={12} /> Limited-time picks
            </span>
            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold text-white">Today's Deals</h1>
            <p className="mt-2 text-white/85 max-w-lg mx-auto text-sm sm:text-base">
              Our best prices and fastest-moving stock, updated in real time — grab them before they're gone.
            </p>
          </div>
        </section>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-14">
          {error && (
            <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-3 max-w-md">
              {error}
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-100 dark:bg-gray-800" />
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-1/3 bg-gray-100 dark:bg-gray-800 rounded" />
                    <div className="h-4 w-2/3 bg-gray-100 dark:bg-gray-800 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                    <FiTrendingDown size={18} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Best Prices</h2>
                </div>
                {bestPrices.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">No deals available right now.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {bestPrices.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center">
                    <FiTag size={18} />
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Almost Gone</h2>
                </div>
                {lowStock.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">Nothing running low right now — check back soon.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
                    {lowStock.map((product) => (
                      <ProductCard key={product._id} product={product} />
                    ))}
                  </div>
                )}
              </section>

              <div className="text-center">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-full transition-colors"
                >
                  Browse All Products
                </Link>
              </div>
            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Deals;
