import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiBox, FiSearch, FiX, FiFilter, FiChevronDown } from "react-icons/fi";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ProductCard from "../components/ProductCard";
import api from "../api/axios";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "newest", label: "Newest First" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
];

const FilterPanel = ({
  searchInput,
  onSearchChange,
  onClearQuery,
  categories,
  categoryCounts,
  activeCategories,
  onToggleCategory,
  priceBounds,
  minInput,
  maxInput,
  onMinChange,
  onMaxChange,
  onClearPriceRange,
  inStockOnly,
  onInStockChange,
  activeFilterCount,
  onClearAll,
}) => (
  <div className="space-y-7">
    <div>
      <label className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        Search
      </label>
      <div className="mt-2 flex items-center bg-gray-100 dark:bg-gray-900 rounded-full px-4 py-2.5 focus-within:ring-2 focus-within:ring-brand-500/40">
        <FiSearch className="text-gray-400 dark:text-gray-500 mr-2 shrink-0" size={16} />
        <input
          type="text"
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search products..."
          className="bg-transparent outline-none text-sm w-full placeholder:text-gray-400 dark:placeholder:text-gray-500 text-gray-900 dark:text-gray-100"
        />
        {searchInput && (
          <button onClick={onClearQuery} aria-label="Clear search" className="shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <FiX size={14} />
          </button>
        )}
      </div>
    </div>

    {categories.length > 0 && (
      <div>
        <label className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
          Category
        </label>
        <div className="mt-3 space-y-2">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center gap-2.5 cursor-pointer group">
              <input
                type="checkbox"
                checked={activeCategories.includes(cat)}
                onChange={() => onToggleCategory(cat)}
                className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-brand-600 focus:ring-brand-500/40 bg-transparent"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white flex-1">
                {cat}
              </span>
              <span className="text-xs text-gray-400 dark:text-gray-500">{categoryCounts[cat]}</span>
            </label>
          ))}
        </div>
      </div>
    )}

    <div>
      <label className="text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-gray-500">
        Price Range{priceBounds.max > 0 ? ` (${priceBounds.min} - ${priceBounds.max})` : ""}
      </label>
      <div className="mt-3 flex items-center gap-2">
        <input
          type="number"
          min="0"
          value={minInput}
          onChange={(e) => onMinChange(e.target.value)}
          placeholder="Min"
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent outline-none focus:ring-2 focus:ring-brand-500/40 text-gray-900 dark:text-gray-100"
        />
        <span className="text-gray-400 text-sm shrink-0">to</span>
        <input
          type="number"
          min="0"
          value={maxInput}
          onChange={(e) => onMaxChange(e.target.value)}
          placeholder="Max"
          className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent outline-none focus:ring-2 focus:ring-brand-500/40 text-gray-900 dark:text-gray-100"
        />
      </div>
      {(minInput || maxInput) && (
        <button onClick={onClearPriceRange} className="mt-2 text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline">
          Reset price
        </button>
      )}
    </div>

    <div>
      <label className="flex items-center gap-2.5 cursor-pointer group">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => onInStockChange(e.target.checked)}
          className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-brand-600 focus:ring-brand-500/40 bg-transparent"
        />
        <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white">
          In Stock Only
        </span>
      </label>
    </div>

    {activeFilterCount > 0 && (
      <button
        onClick={onClearAll}
        className="w-full text-center text-sm font-semibold text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-500/30 rounded-full py-2 hover:bg-brand-50 dark:hover:bg-brand-500/10 transition-colors"
      >
        Clear All Filters
      </button>
    )}
  </div>
);

const Shop = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeCategories = useMemo(
    () => (searchParams.get("category") || "").split(",").filter(Boolean),
    [searchParams]
  );
  const query = searchParams.get("q") || "";
  const sort = searchParams.get("sort") || "featured";
  const inStockOnly = searchParams.get("inStock") === "1";
  const minPriceParam = searchParams.get("min");
  const maxPriceParam = searchParams.get("max");
  const minPrice = minPriceParam !== null ? Number(minPriceParam) : null;
  const maxPrice = maxPriceParam !== null ? Number(maxPriceParam) : null;

  const [searchInput, setSearchInput] = useState(query);
  const [minInput, setMinInput] = useState(minPriceParam ?? "");
  const [maxInput, setMaxInput] = useState(maxPriceParam ?? "");

  // Keep local input state in sync when the URL changes externally (e.g. navbar search, back/forward).
  const lastQueryRef = useRef(query);
  if (lastQueryRef.current !== query) {
    lastQueryRef.current = query;
    if (searchInput !== query) setSearchInput(query);
  }
  const lastPriceParamsRef = useRef(`${minPriceParam ?? ""}|${maxPriceParam ?? ""}`);
  const priceParamsKey = `${minPriceParam ?? ""}|${maxPriceParam ?? ""}`;
  if (lastPriceParamsRef.current !== priceParamsKey) {
    lastPriceParamsRef.current = priceParamsKey;
    setMinInput(minPriceParam ?? "");
    setMaxInput(maxPriceParam ?? "");
  }

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data } = await api.get("/products/get-all-products");
        setProducts(data.products || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load products.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") next.delete(key);
      else next.set(key, value);
    });
    setSearchParams(next);
  };

  useEffect(() => {
    const handle = setTimeout(() => {
      if (searchInput.trim() !== query) updateParams({ q: searchInput.trim() || null });
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    const handle = setTimeout(() => {
      const trimmedMin = minInput.trim();
      const trimmedMax = maxInput.trim();
      if (trimmedMin !== (minPriceParam ?? "") || trimmedMax !== (maxPriceParam ?? "")) {
        updateParams({ min: trimmedMin || null, max: trimmedMax || null });
      }
    }, 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [minInput, maxInput]);

  const categoryCounts = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      if (!p.category) return;
      counts[p.category] = (counts[p.category] || 0) + 1;
    });
    return counts;
  }, [products]);

  const categories = useMemo(() => Object.keys(categoryCounts).sort(), [categoryCounts]);

  const priceBounds = useMemo(() => {
    if (products.length === 0) return { min: 0, max: 0 };
    const prices = products.map((p) => p.price ?? 0);
    return { min: Math.floor(Math.min(...prices)), max: Math.ceil(Math.max(...prices)) };
  }, [products]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeCategories.length > 0) {
      list = list.filter((p) => activeCategories.includes(p.category));
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) => p.title?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
      );
    }
    if (minPrice !== null && !Number.isNaN(minPrice)) {
      list = list.filter((p) => (p.price ?? 0) >= minPrice);
    }
    if (maxPrice !== null && !Number.isNaN(maxPrice)) {
      list = list.filter((p) => (p.price ?? 0) <= maxPrice);
    }
    if (inStockOnly) {
      list = list.filter((p) => p.stocks > 0);
    }

    const sorted = [...list];
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
        break;
      case "price-desc":
        sorted.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
        break;
      case "newest":
        sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        break;
      case "name-asc":
        sorted.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
        break;
      case "name-desc":
        sorted.sort((a, b) => (b.title || "").localeCompare(a.title || ""));
        break;
      default:
        break;
    }
    return sorted;
  }, [products, activeCategories, query, minPrice, maxPrice, inStockOnly, sort]);

  const toggleCategory = (cat) => {
    const next = activeCategories.includes(cat)
      ? activeCategories.filter((c) => c !== cat)
      : [...activeCategories, cat];
    updateParams({ category: next.length ? next.join(",") : null });
  };

  const removeCategory = (cat) => toggleCategory(cat);

  const setSort = (value) => updateParams({ sort: value === "featured" ? null : value });

  const setInStock = (checked) => updateParams({ inStock: checked ? "1" : null });

  const clearQuery = () => setSearchInput("");

  const clearPriceRange = () => {
    setMinInput("");
    setMaxInput("");
    updateParams({ min: null, max: null });
  };

  const clearAll = () => {
    setSearchInput("");
    setMinInput("");
    setMaxInput("");
    setSearchParams(new URLSearchParams());
  };

  const activeFilterCount =
    activeCategories.length +
    (query.trim() ? 1 : 0) +
    (minPrice !== null || maxPrice !== null ? 1 : 0) +
    (inStockOnly ? 1 : 0) +
    (sort !== "featured" ? 1 : 0);

  const filterPanelProps = {
    searchInput,
    onSearchChange: setSearchInput,
    onClearQuery: clearQuery,
    categories,
    categoryCounts,
    activeCategories,
    onToggleCategory: toggleCategory,
    priceBounds,
    minInput,
    maxInput,
    onMinChange: setMinInput,
    onMaxChange: setMaxInput,
    onClearPriceRange: clearPriceRange,
    inStockOnly,
    onInStockChange: setInStock,
    activeFilterCount,
    onClearAll: clearAll,
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        <div className="flex items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Shop All Products</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{filteredProducts.length} products available</p>
          </div>
          <button
            onClick={() => setFiltersOpen(true)}
            className="lg:hidden relative inline-flex items-center gap-2 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium text-sm px-4 py-2.5 rounded-full shrink-0"
          >
            <FiFilter size={15} /> Filters
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-brand-600 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-6">
          {query && (
            <span className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-sm font-medium px-4 py-1.5 rounded-full">
              "{query}"
              <button onClick={clearQuery} aria-label="Clear search"><FiX size={13} /></button>
            </span>
          )}
          {activeCategories.map((cat) => (
            <span key={cat} className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-sm font-medium px-4 py-1.5 rounded-full">
              {cat}
              <button onClick={() => removeCategory(cat)} aria-label={`Remove ${cat}`}><FiX size={13} /></button>
            </span>
          ))}
          {(minPrice !== null || maxPrice !== null) && (
            <span className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-sm font-medium px-4 py-1.5 rounded-full">
              ${minPrice ?? 0} - ${maxPrice ?? priceBounds.max}
              <button onClick={clearPriceRange} aria-label="Clear price filter"><FiX size={13} /></button>
            </span>
          )}
          {inStockOnly && (
            <span className="inline-flex items-center gap-2 bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-400 text-sm font-medium px-4 py-1.5 rounded-full">
              In Stock Only
              <button onClick={() => setInStock(false)} aria-label="Remove in-stock filter"><FiX size={13} /></button>
            </span>
          )}
          {activeFilterCount > 1 && (
            <button onClick={clearAll} className="text-sm text-gray-500 dark:text-gray-400 font-medium hover:text-gray-700 dark:hover:text-gray-200 underline underline-offset-2">
              Clear all
            </button>
          )}
        </div>

        <div className="lg:grid lg:grid-cols-[240px_1fr] lg:gap-10 lg:items-start">
          <aside className="hidden lg:block sticky top-24 bg-gray-50 dark:bg-gray-900/60 rounded-2xl p-5 border border-gray-100 dark:border-gray-800">
            <FilterPanel {...filterPanelProps} />
          </aside>

          {filtersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden">
              <div className="absolute inset-0 bg-black/50" onClick={() => setFiltersOpen(false)} />
              <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-white dark:bg-gray-950 shadow-xl overflow-y-auto animate-slide-in-right">
                <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-950">
                  <h2 className="font-bold text-gray-900 dark:text-white">Filters</h2>
                  <button onClick={() => setFiltersOpen(false)} aria-label="Close filters" className="text-gray-500 dark:text-gray-400">
                    <FiX size={22} />
                  </button>
                </div>
                <div className="p-5">
                  <FilterPanel {...filterPanelProps} />
                </div>
                <div className="p-5 pt-0 sticky bottom-0 bg-white dark:bg-gray-950">
                  <button
                    onClick={() => setFiltersOpen(false)}
                    className="w-full bg-brand-600 hover:bg-brand-700 text-white font-semibold py-3 rounded-full transition-colors"
                  >
                    Show {filteredProducts.length} Results
                  </button>
                </div>
              </div>
            </div>
          )}

          <div>
            <div className="hidden sm:flex items-center justify-end mb-5">
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="appearance-none text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-full pl-4 pr-9 py-2.5 outline-none focus:ring-2 focus:ring-brand-500/40 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      Sort: {opt.label}
                    </option>
                  ))}
                </select>
                <FiChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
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
            ) : error ? (
              <div className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border border-red-100 dark:border-red-500/20 rounded-lg px-4 py-3 max-w-md">
                {error}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 py-20 text-gray-400 dark:text-gray-600">
                <FiBox size={32} />
                <p className="text-sm">No products match your filters.</p>
                {activeFilterCount > 0 && (
                  <button onClick={clearAll} className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:underline">
                    Clear all filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Shop;
