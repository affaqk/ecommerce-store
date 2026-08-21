import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiShoppingCart, FiCheck, FiHeart } from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import { useCart } from "../context/useCart";
import { useWishlist } from "../context/useWishlist";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { isFavorite, toggleFavorite } = useWishlist();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [favBusy, setFavBusy] = useState(false);

  const outOfStock = product.stocks <= 0;
  const favorite = isFavorite(product._id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setAdding(true);
    try {
      await addToCart(product._id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1500);
    } finally {
      setAdding(false);
    }
  };

  const handleToggleFavorite = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate("/login");
      return;
    }
    setFavBusy(true);
    try {
      await toggleFavorite(product._id);
    } finally {
      setFavBusy(false);
    }
  };

  return (
    <Link
      to={`/product/${product._id}`}
      className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm hover:shadow-lg dark:hover:shadow-black/40 hover:-translate-y-0.5 transition-all duration-300 overflow-hidden block"
    >
      <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-800">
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
        <button
          onClick={handleToggleFavorite}
          disabled={favBusy}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={favorite}
          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-sm transition-colors disabled:opacity-60 ${
            favorite
              ? "bg-brand-600 text-white"
              : "bg-white/90 dark:bg-gray-900/80 text-gray-500 dark:text-gray-300 hover:text-brand-600 dark:hover:text-brand-400"
          }`}
        >
          <FiHeart size={15} className={favorite ? "fill-current" : ""} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wide">{product.category}</p>
        <h3 className="font-semibold text-gray-900 dark:text-gray-100 text-sm truncate mt-0.5">{product.title}</h3>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-gray-900 dark:text-gray-100">${product.price}</span>
          <button
            onClick={handleAddToCart}
            disabled={outOfStock || adding}
            className="w-9 h-9 rounded-full bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center hover:bg-brand-600 hover:text-white transition-colors disabled:opacity-40 disabled:hover:bg-brand-50 disabled:hover:text-brand-600 dark:disabled:hover:bg-brand-500/10 dark:disabled:hover:text-brand-400"
            aria-label="Add to cart"
          >
            {added ? <FiCheck size={16} /> : <FiShoppingCart size={16} />}
          </button>
        </div>
      </div>
    </Link>
  );
};

export default ProductCard;
