import User from "../models/userModel.js";
import Product from "../models/productModel.js";
import Order from "../models/orderModel.js";

const ORDER_STATUSES = ["Processing", "Shipped", "Delivered", "Cancelled"];

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -resetPasswordToken -resetPasswordExpire");
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate("user", "name email").sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    const wasCancelled = order.status === "Cancelled";
    const isNowCancelled = status === "Cancelled";

    if (isNowCancelled && !wasCancelled) {
      await Promise.all(
        order.items.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stocks: item.quantity } })
        )
      );
    } else if (!isNowCancelled && wasCancelled) {
      await Promise.all(
        order.items.map((item) =>
          Product.findByIdAndUpdate(item.product, { $inc: { stocks: -item.quantity } })
        )
      );
    }

    order.status = status;
    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated",
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const [totalUsers, totalProducts, usersByRoleAgg, productsByCategoryAgg, stockAgg] =
      await Promise.all([
        User.countDocuments(),
        Product.countDocuments(),
        User.aggregate([{ $group: { _id: "$role", count: { $sum: 1 } } }]),
        Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
        Product.aggregate([{ $group: { _id: null, totalStock: { $sum: "$stocks" } } }]),
      ]);

    const usersByRole = usersByRoleAgg.map((r) => ({ role: r._id || "user", count: r.count }));
    const productsByCategory = productsByCategoryAgg.map((c) => ({ category: c._id || "Uncategorized", count: c.count }));
    const totalAdmins = usersByRole.find((r) => r.role === "admin")?.count || 0;
    const totalStock = stockAgg[0]?.totalStock || 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalProducts,
        totalAdmins,
        totalStock,
        usersByRole,
        productsByCategory,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      error,
    });
  }
};
