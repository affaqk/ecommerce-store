import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiTruck, FiShield, FiRefreshCw, FiHeadphones } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import { categories } from "../data/dummyData";
import api from "../api/axios";

const img = (id, w = 1200) => `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

const heroImage = img("1441984904996-e0b6ba687e04", 1400);

const categoryImages = {
  Electronics: img("1498049794561-7780e7231661", 500),
  Fashion: img("1524504388940-b1c1722653e1", 500),
  "Home & Living": img("1493663284031-b7e3aefcae8e", 500),
  Beauty: img("1522335789203-aabd1fc54bc9", 500),
  Sports: img("1517649763962-0c623066013b", 500),
  Toys: img("1558877385-81a1c7e67d72", 500),
};

const lookbook = [
  {
    title: "New Arrivals",
    subtitle: "Fresh drops, every week",
    image: img("1490114538077-0a7f8cb49891", 900),
    to: "/shop",
  },
  {
    title: "Street Style",
    subtitle: "Bold looks for everyday wear",
    image: img("1490481651871-ab68de25d43d", 900),
    to: "/shop",
  },
  {
    title: "Up to 50% Off",
    subtitle: "Season sale, limited time",
    image: img("1523381210434-271e8be1f52b", 900),
    to: "/deals",
  },
];

const perks = [
  { icon: FiTruck, title: "Free Shipping", desc: "On all orders over $50" },
  { icon: FiRefreshCw, title: "Easy Returns", desc: "30-day return policy" },
  { icon: FiShield, title: "Secure Payment", desc: "100% protected checkout" },
  { icon: FiHeadphones, title: "24/7 Support", desc: "Dedicated support team" },
];

const Landing = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get("/products/get-all-products");
        setFeaturedProducts((data.products || []).slice(0, 4));
      } catch {
        setFeaturedProducts([]);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 transition-colors">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Trendy clothing collection" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-36">
          <div className="max-w-xl animate-fade-in">
            <span className="inline-block bg-white/15 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/20">
              New Season Collection
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight">
              Trendy Styles, <br />
              <span className="text-brand-400">Made for You</span>
            </h1>
            <p className="mt-5 text-gray-200 text-lg max-w-md">
              Fresh drops every week — street style, everyday essentials, and standout pieces that keep you ahead of the trend.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 bg-brand-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-brand-700 transition-colors shadow-lg shadow-black/20"
              >
                Shop Now <FiArrowRight />
              </Link>
              <Link
                to="/categories"
                className="inline-flex items-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 rounded-full hover:bg-white/10 transition-colors backdrop-blur-sm"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-gray-100 dark:border-gray-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
          {perks.map((perk) => (
            <div key={perk.title} className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center shrink-0">
                <perk.icon size={20} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{perk.title}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">{perk.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">The Style Edit</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Curated looks straight off the runway</p>
          </div>
        </div>
        <div className="grid sm:grid-cols-3 gap-5">
          {lookbook.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group relative aspect-[3/4] rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow"
            >
              <img
                src={item.image}
                alt={item.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="text-white font-bold text-xl">{item.title}</h3>
                <p className="text-gray-200 text-sm mt-1">{item.subtitle}</p>
                <span className="inline-flex items-center gap-1 text-white text-sm font-semibold mt-3 group-hover:gap-2 transition-all">
                  Shop Now <FiArrowRight size={14} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-50 dark:bg-gray-900/60 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Shop by Category</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Find exactly what you're looking for</p>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/shop?category=${encodeURIComponent(cat.name)}`}
                className="group relative aspect-square rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
              >
                {categoryImages[cat.name] ? (
                  <>
                    <img
                      src={categoryImages[cat.name]}
                      alt={cat.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/35 group-hover:bg-black/45 transition-colors" />
                    <span className="absolute bottom-3 left-0 right-0 text-center text-sm font-semibold text-white px-2">
                      {cat.name}
                    </span>
                  </>
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 group-hover:bg-brand-50 dark:group-hover:bg-brand-500/10 transition-colors">
                    <span className="text-3xl">{cat.emoji}</span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 px-2 text-center">{cat.name}</span>
                  </div>
                )}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Featured Products</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">Hand-picked favorites just for you</p>
          </div>
          <Link to="/shop" className="hidden sm:inline-flex items-center gap-1 text-brand-600 dark:text-brand-400 font-semibold text-sm hover:gap-2 transition-all">
            View All <FiArrowRight size={16} />
          </Link>
        </div>
        {featuredProducts.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">No products available yet.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="bg-gray-900 dark:bg-gray-900 border border-transparent dark:border-gray-800 rounded-3xl px-8 py-12 sm:py-16 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">Join Our Newsletter</h2>
          <p className="text-gray-400 mt-2 max-w-md mx-auto">
            Get 10% off your first order and stay up to date with the latest drops and deals.
          </p>
          <form className="mt-6 flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-5 py-3 rounded-full outline-none text-sm"
            />
            <button className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6 py-3 rounded-full transition-colors">
              Subscribe
            </button>
          </form>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Landing;
