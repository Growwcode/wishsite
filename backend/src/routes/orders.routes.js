import express from "express";
import { requireAdmin, requireAuth } from "../middleware/auth.js";
import { Order } from "../models/Order.js";

const router = express.Router();

router.use(requireAuth, requireAdmin);

router.get("/", async (_req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.patch("/:id", async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!["paid", "refunded", "pending"].includes(paymentStatus)) {
      return res.status(400).json({ error: "Invalid payment status." });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { paymentStatus },
      { new: true },
    );
    if (!order) {
      return res.status(404).json({ error: "Order not found." });
    }
    res.json({ order });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
