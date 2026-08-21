import { useContext } from "react";
import { WishlistContext } from "./wishlistContextBase";

export const useWishlist = () => useContext(WishlistContext);
