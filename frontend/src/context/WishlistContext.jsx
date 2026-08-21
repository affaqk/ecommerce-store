import { useEffect, useMemo, useState } from "react";
import { WishlistContext } from "./wishlistContextBase";
import { useAuth } from "./useAuth";
import api from "../api/axios";

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (!user) {
        setItems([]);
        return;
      }
      setLoading(true);
      try {
        const { data } = await api.get("/wishlist");
        setItems(data.wishlist.items || []);
      } catch {
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, [user]);

  const refreshWishlist = async () => {
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.get("/wishlist");
      setItems(data.wishlist.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToWishlist = async (productId) => {
    const { data } = await api.post("/wishlist/add", { productId });
    setItems(data.wishlist.items || []);
  };

  const removeFromWishlist = async (productId) => {
    const { data } = await api.delete(`/wishlist/remove/${productId}`);
    setItems(data.wishlist.items || []);
  };

  const isFavorite = (productId) => items.some((item) => item.product?._id === productId);

  const toggleFavorite = async (productId) => {
    if (isFavorite(productId)) {
      await removeFromWishlist(productId);
    } else {
      await addToWishlist(productId);
    }
  };

  const itemCount = useMemo(() => items.length, [items]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        itemCount,
        isFavorite,
        toggleFavorite,
        addToWishlist,
        removeFromWishlist,
        refreshWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
