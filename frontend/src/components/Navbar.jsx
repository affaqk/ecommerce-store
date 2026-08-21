import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiHeart,
  FiShoppingCart,
  FiUser,
  FiMenu,
  FiX,
  FiLogOut,
  FiGrid,
  FiPackage,
  FiSun,
  FiMoon,
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";
import { useTheme } from "../context/useTheme";
import api from "../api/axios";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/categories" },
  { label: "Deals", to: "/deals" },
];

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const { itemCount: favoriteCount } = useWishlist();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [allProducts, setAllProducts] = useState([]);
  const profileMenuRef = useRef(null);
  const searchRef = useRef(null);
  const mobileSearchRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (
        searchRef.current && !searchRef.current.contains(e.target) &&
        mobileSearchRef.current && !mobileSearchRef.current.contains(e.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get("/products/get-all-products");
        setAllProducts(data.products || []);
      } catch {
        setAllProducts([]);
      }
    };
    fetchProducts();
  }, []);

  const suggestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter((p) => p.title?.toLowerCase().includes(q)).slice(0, 6);
  }, [search, allProducts]);

  const handleProfileClick = () => {
    if (user) {
      setProfileMenuOpen((open) => !open);
    } else {
      navigate("/login");
    }
  };

  const handleGoToProfile = () => {
    setProfileMenuOpen(false);
    navigate("/profile");
  };

  const handleGoToOrders = () => {
    setProfileMenuOpen(false);
    navigate("/orders");
  };

  const handleGoToAdmin = () => {
    setProfileMenuOpen(false);
    navigate("/admin");
  };

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    await logout();
    navigate("/login");
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setMenuOpen(false);
    setShowSuggestions(false);
    navigate(search.trim() ? `/shop?q=${encodeURIComponent(search.trim())}` : "/shop");
  };

  const handleSuggestionClick = (productId) => {
    setShowSuggestions(false);
    setMenuOpen(false);
    setSearch("");
    navigate(`/product/${productId}`);
  };

  const navLinkClass = ({ isActive }) =>
    `relative transition-colors hover:text-brand-600 dark:hover:text-brand-400 ${
      isActive ? "text-brand-600 dark:text-brand-400" : "text-gray-700 dark:text-gray-300"
    }`;

  return (
    <header className="sticky top-0 z-50 bg-white/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-100 dark:border-gray-800 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="text-2xl font-extrabold tracking-tight text-brand-600 dark:text-brand-400">
              Shop<span className="text-gray-900 dark:text-gray-100">Ease</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"} className={navLinkClass}>
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div ref={searchRef} className="hidden sm:block relative flex-1 max-w-md">
            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center bg-gray-100 dark:bg-gray-900 rounded-full px-4 py-2 transition-colors focus-within:ring-2 focus-within:ring-brand-500/40"
            >
              <FiSearch className="text-gray-400 dark:text-gray-500 mr-2 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onKeyDown={(e) => e.key === "Escape" && setShowSuggestions(false)}
                placeholder="Search products..."
                className="bg-transparent outline-none text-sm w-full placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100"
              />
              {search && (
                <button type="button" onClick={() => setSearch("")} aria-label="Clear search" className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                  <FiX size={14} />
                </button>
              )}
            </form>

            {showSuggestions && search.trim() && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 py-2 animate-scale-in origin-top overflow-hidden z-50">
                {suggestions.length > 0 ? (
                  <>
                    {suggestions.map((product) => (
                      <button
                        key={product._id}
                        onClick={() => handleSuggestionClick(product._id)}
                        className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
                      >
                        <img
                          src={product.images?.[0]?.url}
                          alt={product.title}
                          className="w-9 h-9 rounded-lg object-cover bg-gray-100 dark:bg-gray-800 shrink-0"
                        />
                        <span className="flex-1 min-w-0">
                          <span className="block text-sm text-gray-900 dark:text-gray-100 truncate">{product.title}</span>
                          <span className="block text-xs text-gray-400 dark:text-gray-500">{product.category}</span>
                        </span>
                        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 shrink-0">${product.price}</span>
                      </button>
                    ))}
                    <button
                      onClick={handleSearchSubmit}
                      className="w-full text-center text-sm font-semibold text-brand-600 dark:text-brand-400 px-4 py-2 mt-1 border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      See all results for "{search.trim()}"
                    </button>
                  </>
                ) : (
                  <p className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500">No products found.</p>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors"
              aria-label="Toggle dark mode"
            >
              {theme === "dark" ? <FiSun size={20} /> : <FiMoon size={20} />}
            </button>
            <Link
              to={user ? "/wishlist" : "/login"}
              className="hidden sm:inline-flex p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors relative"
              aria-label="Favorites"
            >
              <FiHeart size={20} />
              {favoriteCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {favoriteCount}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors relative"
              aria-label="Cart"
            >
              <FiShoppingCart size={20} />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <div className="relative" ref={profileMenuRef}>
              <button
                onClick={handleProfileClick}
                className="flex items-center gap-2 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors"
                aria-label="Profile"
              >
                {user?.profile?.url ? (
                  <img src={user.profile.url} alt={user.name} className="w-7 h-7 rounded-full object-cover" />
                ) : (
                  <FiUser size={20} />
                )}
                <span className="hidden lg:inline text-sm font-medium">
                  {user ? user.name.split(" ")[0] : "Sign in"}
                </span>
              </button>

              {user && profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-44 bg-white dark:bg-gray-900 rounded-lg shadow-lg border border-gray-100 dark:border-gray-800 py-1 text-sm text-gray-700 dark:text-gray-300 animate-scale-in origin-top-right">
                  <button
                    onClick={handleGoToProfile}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
                  >
                    <FiUser size={16} />
                    Profile
                  </button>
                  <button
                    onClick={handleGoToOrders}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
                  >
                    <FiPackage size={16} />
                    My Orders
                  </button>
                  {user.role === "admin" && (
                    <button
                      onClick={handleGoToAdmin}
                      className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
                    >
                      <FiGrid size={16} />
                      Admin Dashboard
                    </button>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left text-red-600 dark:text-red-400"
                  >
                    <FiLogOut size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
            <button
              className="md:hidden p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 flex flex-col gap-3 text-sm font-medium border-t border-gray-100 dark:border-gray-800 pt-3 animate-fade-in">
            <div ref={mobileSearchRef} className="relative sm:hidden mb-1">
              <form
                onSubmit={handleSearchSubmit}
                className="flex items-center bg-gray-100 dark:bg-gray-900 rounded-full px-4 py-2"
              >
                <FiSearch className="text-gray-400 dark:text-gray-500 mr-2 shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setShowSuggestions(true);
                  }}
                  onFocus={() => setShowSuggestions(true)}
                  onKeyDown={(e) => e.key === "Escape" && setShowSuggestions(false)}
                  placeholder="Search products..."
                  className="bg-transparent outline-none text-sm w-full placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100"
                />
              </form>

              {showSuggestions && search.trim() && (
                <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-lg border border-gray-100 dark:border-gray-800 py-2 z-50">
                  {suggestions.length > 0 ? (
                    <>
                      {suggestions.map((product) => (
                        <button
                          key={product._id}
                          onClick={() => handleSuggestionClick(product._id)}
                          className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-800 text-left"
                        >
                          <img
                            src={product.images?.[0]?.url}
                            alt={product.title}
                            className="w-9 h-9 rounded-lg object-cover bg-gray-100 dark:bg-gray-800 shrink-0"
                          />
                          <span className="flex-1 min-w-0">
                            <span className="block text-sm text-gray-900 dark:text-gray-100 truncate">{product.title}</span>
                            <span className="block text-xs text-gray-400 dark:text-gray-500">{product.category}</span>
                          </span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 shrink-0">${product.price}</span>
                        </button>
                      ))}
                      <button
                        onClick={handleSearchSubmit}
                        className="w-full text-center text-sm font-semibold text-brand-600 dark:text-brand-400 px-4 py-2 mt-1 border-t border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                      >
                        See all results for "{search.trim()}"
                      </button>
                    </>
                  ) : (
                    <p className="px-4 py-3 text-sm text-gray-400 dark:text-gray-500">No products found.</p>
                  )}
                </div>
              )}
            </div>
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={() => setMenuOpen(false)}
                className={navLinkClass}
              >
                {link.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
