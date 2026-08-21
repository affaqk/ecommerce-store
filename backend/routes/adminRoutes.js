import express from "express";
const adminRouter = express.Router();
import { isAuthenticatedUser, authorizeRoles } from "../utils/userAuth.js";
import {
  getDashboardStats,
  getAllUsers,
  getAllOrders,
  updateOrderStatus,
} from "../controllers/adminController.js";

adminRouter.get("/stats", isAuthenticatedUser, authorizeRoles("admin"), getDashboardStats);
adminRouter.get("/users", isAuthenticatedUser, authorizeRoles("admin"), getAllUsers);
adminRouter.get("/orders", isAuthenticatedUser, authorizeRoles("admin"), getAllOrders);
adminRouter.put("/orders/:id/status", isAuthenticatedUser, authorizeRoles("admin"), updateOrderStatus);

export default adminRouter;
